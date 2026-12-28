import { Router } from 'express';
import { z } from 'zod';
import { POStatus, QuotationStatus, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode, roundCurrency, toNumber } from '../../utils/codes';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';
import { generateSimplePdf } from '../../services/export.service';
import { notifyRoleUsers } from '../../services/notification.service';

const router = Router();
router.use(authenticate);

// ======================== QUOTATIONS ========================

const quotationSchema = z.object({
  eventId: z.string().min(1),
  vendorId: z.string().min(1),
  requirementId: z.string().optional().nullable(),
  validUntil: z.string().optional(),
  itemDescription: z.string().min(2),
  quantity: z.coerce.number().positive().default(1),
  unitPrice: z.coerce.number().min(0),
  discount: z.coerce.number().min(0).default(0),
  taxPercent: z.coerce.number().min(0).max(100).default(18),
  transportCharge: z.coerce.number().min(0).default(0),
  terms: z.string().optional(),
  status: z.nativeEnum(QuotationStatus).optional(),
});

router.get(
  '/quotations',
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const requirementId = req.query.requirementId ? String(req.query.requirementId) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (requirementId) where.requirementId = requirementId;
    if (req.user!.role === Role.VENDOR) where.vendorId = req.user!.vendorId ?? 'none';

    const data = await prisma.quotation.findMany({
      where,
      orderBy: { quotationDate: 'desc' },
      include: {
        vendor: { select: { id: true, vendorName: true, vendorCode: true, rating: true } },
        event: { select: { id: true, eventName: true, eventCode: true } },
        requirement: { select: { id: true, reqCode: true, itemName: true, category: true, estimatedTotal: true } },
        selectedBy: { select: { fullName: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/quotations',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.PROCUREMENT_MANAGER, Role.EVENT_MANAGER, Role.VENDOR),
  validate({ body: quotationSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const vendorId = req.user!.role === Role.VENDOR ? req.user!.vendorId! : body.vendorId;
    if (!vendorId) throw new BadRequestError('Vendor ID is required');

    const base = body.quantity * body.unitPrice - body.discount;
    const taxAmount = roundCurrency((Math.max(0, base) * body.taxPercent) / 100);
    const totalAmount = roundCurrency(Math.max(0, base) + taxAmount + body.transportCharge);

    const created = await prisma.quotation.create({
      data: {
        quotationNumber: generateCode('QT'),
        eventId: body.eventId,
        vendorId,
        requirementId: body.requirementId ?? null,
        validUntil: body.validUntil ? new Date(body.validUntil) : null,
        itemDescription: body.itemDescription,
        quantity: body.quantity,
        unitPrice: body.unitPrice,
        discount: body.discount,
        taxPercent: body.taxPercent,
        taxAmount,
        transportCharge: body.transportCharge,
        totalAmount,
        terms: body.terms,
        status: req.user!.role === Role.VENDOR ? QuotationStatus.RECEIVED : body.status ?? QuotationStatus.REQUESTED,
      },
    });

    await logAudit({
      userId: req.user!.id,
      action: 'QUOTATION_CREATED',
      entityType: 'Quotation',
      entityId: created.id,
      eventId: created.eventId,
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/quotations/:id/select',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.PROCUREMENT_MANAGER),
  validate({ body: z.object({ selectionReason: z.string().min(3) }) }),
  asyncHandler(async (req, res) => {
    const quote = await prisma.quotation.findUnique({ where: { id: req.params.id } });
    if (!quote) throw new NotFoundError('Quotation');

    const updated = await prisma.$transaction(async (tx) => {
      if (quote.requirementId) {
        await tx.quotation.updateMany({
          where: { requirementId: quote.requirementId, id: { not: quote.id }, status: { not: 'EXPIRED' } },
          data: { status: QuotationStatus.REJECTED },
        });
        await tx.eventRequirement.update({
          where: { id: quote.requirementId },
          data: { assignedVendorId: quote.vendorId, status: 'VENDOR_SELECTED' },
        });
      }
      return tx.quotation.update({
        where: { id: quote.id },
        data: {
          status: QuotationStatus.SELECTED,
          selectionReason: req.body.selectionReason,
          selectedById: req.user!.id,
          selectedAt: new Date(),
        },
      });
    });

    await logAudit({
      userId: req.user!.id,
      action: 'QUOTATION_SELECTED',
      entityType: 'Quotation',
      entityId: quote.id,
      eventId: quote.eventId,
      details: { reason: req.body.selectionReason },
    });
    res.json({ success: true, data: updated });
  })
);

// ======================== PURCHASE ORDERS ========================

const poItemSchema = z.object({
  description: z.string().min(2),
  quantity: z.coerce.number().positive(),
  unit: z.string().default('Unit'),
  unitPrice: z.coerce.number().min(0),
  taxPercent: z.coerce.number().min(0).max(100).default(18),
});

const createPOSchema = z.object({
  eventId: z.string().min(1),
  vendorId: z.string().min(1),
  quotationId: z.string().optional().nullable(),
  deliveryDeadline: z.string().optional(),
  deliveryLocation: z.string().min(2),
  discount: z.coerce.number().min(0).default(0),
  deliveryCharges: z.coerce.number().min(0).default(0),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(poItemSchema).min(1),
});

router.get(
  '/purchase-orders',
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const status = req.query.status ? (String(req.query.status) as POStatus) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (status) where.status = status;
    if (req.user!.role === Role.VENDOR) where.vendorId = req.user!.vendorId ?? 'none';

    const data = await prisma.purchaseOrder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        vendor: { select: { id: true, vendorName: true, vendorCode: true, phone: true } },
        event: { select: { id: true, eventName: true, eventCode: true } },
        items: true,
        approvedBy: { select: { fullName: true } },
        approvalHistory: { orderBy: { createdAt: 'desc' }, include: { actor: { select: { fullName: true, role: true } } } },
        _count: { select: { deliveries: true, vendorInvoices: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/purchase-orders',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.PROCUREMENT_MANAGER),
  validate({ body: createPOSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    let subtotal = 0;
    let taxAmount = 0;
    const itemsData = body.items.map((item: z.infer<typeof poItemSchema>) => {
      const base = item.quantity * item.unitPrice;
      const tax = (base * item.taxPercent) / 100;
      subtotal += base;
      taxAmount += tax;
      return {
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        taxPercent: item.taxPercent,
        lineTotal: roundCurrency(base + tax),
      };
    });
    subtotal = roundCurrency(subtotal);
    taxAmount = roundCurrency(taxAmount);
    const grandTotal = roundCurrency(subtotal - body.discount + taxAmount + body.deliveryCharges);

    const created = await prisma.purchaseOrder.create({
      data: {
        poNumber: generateCode('PO'),
        eventId: body.eventId,
        vendorId: body.vendorId,
        quotationId: body.quotationId ?? null,
        deliveryDeadline: body.deliveryDeadline ? new Date(body.deliveryDeadline) : null,
        deliveryLocation: body.deliveryLocation,
        subtotal,
        discount: body.discount,
        taxAmount,
        deliveryCharges: body.deliveryCharges,
        grandTotal,
        paymentTerms: body.paymentTerms,
        notes: body.notes,
        status: POStatus.PENDING_APPROVAL,
        items: { create: itemsData },
        approvalHistory: {
          create: {
            action: 'SUBMITTED',
            fromStatus: null,
            toStatus: POStatus.PENDING_APPROVAL,
            comment: 'PO created and submitted for approval',
            actorId: req.user!.id,
          },
        },
      },
      include: { items: true },
    });

    await notifyRoleUsers(
      'ADMIN',
      'PO Awaiting Approval',
      `${created.poNumber} (₹${grandTotal.toLocaleString('en-IN')}) needs approval.`,
      'APPROVAL',
      `/events/${created.eventId}?tab=purchase-orders`
    );

    await logAudit({
      userId: req.user!.id,
      action: 'PO_CREATED',
      entityType: 'PurchaseOrder',
      entityId: created.id,
      eventId: created.eventId,
      details: { poNumber: created.poNumber, grandTotal },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/purchase-orders/:id/action',
  validate({
    body: z.object({
      action: z.enum(['APPROVE', 'REJECT', 'SEND', 'ACCEPT', 'VENDOR_REJECT', 'CANCEL']),
      comment: z.string().optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const po = await prisma.purchaseOrder.findUnique({ where: { id: req.params.id } });
    if (!po) throw new NotFoundError('Purchase Order');

    const { action, comment } = req.body;
    const role = req.user!.role;

    let nextStatus: POStatus = po.status;
    if (action === 'APPROVE' || action === 'REJECT') {
      if (role !== Role.SUPER_ADMIN && role !== Role.ADMIN) {
        throw new ForbiddenError('Only Admin or Super Admin can approve/reject purchase orders');
      }
      nextStatus = action === 'APPROVE' ? POStatus.APPROVED : POStatus.REJECTED;
    } else if (action === 'SEND') {
      if (role !== Role.SUPER_ADMIN && role !== Role.ADMIN && role !== Role.PROCUREMENT_MANAGER) {
        throw new ForbiddenError('Unauthorized to send PO to vendor');
      }
      nextStatus = POStatus.SENT_TO_VENDOR;
    } else if (action === 'ACCEPT' || action === 'VENDOR_REJECT') {
      if (role === Role.VENDOR && po.vendorId !== req.user!.vendorId) {
        throw new ForbiddenError('You can only respond to your own purchase orders');
      }
      if (role !== Role.VENDOR && role !== Role.SUPER_ADMIN && role !== Role.ADMIN) {
        throw new ForbiddenError('Unauthorized vendor action');
      }
      nextStatus = action === 'ACCEPT' ? POStatus.ACCEPTED : POStatus.REJECTED;
    } else if (action === 'CANCEL') {
      if (role !== Role.SUPER_ADMIN && role !== Role.ADMIN) {
        throw new ForbiddenError('Only Admin or Super Admin can cancel purchase orders');
      }
      nextStatus = POStatus.CANCELLED;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.purchaseOrder.update({
        where: { id: po.id },
        data: {
          status: nextStatus,
          ...(action === 'APPROVE' ? { approvedById: req.user!.id, approvedAt: new Date() } : {}),
          ...(action === 'ACCEPT' ? { vendorAcceptedAt: new Date() } : {}),
          ...(action === 'CANCEL' ? { cancellationReason: comment } : {}),
        },
      });
      await tx.pOApprovalHistory.create({
        data: { poId: po.id, action, fromStatus: po.status, toStatus: nextStatus, comment, actorId: req.user!.id },
      });
      return p;
    });

    await logAudit({
      userId: req.user!.id,
      action: `PO_${action}`,
      entityType: 'PurchaseOrder',
      entityId: po.id,
      eventId: po.eventId,
      details: { from: po.status, to: nextStatus, comment },
    });
    res.json({ success: true, data: updated });
  })
);

router.get(
  '/purchase-orders/:id/pdf',
  asyncHandler(async (req, res) => {
    const po = await prisma.purchaseOrder.findUnique({
      where: { id: req.params.id },
      include: { vendor: true, event: true, items: true },
    });
    if (!po) throw new NotFoundError('Purchase Order');

    const lines = [
      `Purchase Order: ${po.poNumber} (Rev ${po.revisionNumber})`,
      `Status: ${po.status}`,
      `Event: ${po.event.eventCode} — ${po.event.eventName}`,
      `Vendor: ${po.vendor.businessName} (${po.vendor.gstNumber ?? 'N/A'})`,
      `Delivery Location: ${po.deliveryLocation}`,
      '---',
      ...po.items.map(
        (i, idx) =>
          `${idx + 1}. ${i.description} | Qty: ${toNumber(i.quantity)} ${i.unit} x ₹${toNumber(i.unitPrice)} (GST ${toNumber(i.taxPercent)}%) = ₹${toNumber(i.lineTotal)}`
      ),
      '---',
      `Subtotal: ₹${toNumber(po.subtotal).toLocaleString('en-IN')}`,
      `Discount: ₹${toNumber(po.discount).toLocaleString('en-IN')}`,
      `Tax (GST): ₹${toNumber(po.taxAmount).toLocaleString('en-IN')}`,
      `Delivery Charges: ₹${toNumber(po.deliveryCharges).toLocaleString('en-IN')}`,
      `GRAND TOTAL: ₹${toNumber(po.grandTotal).toLocaleString('en-IN')}`,
    ];

    const buffer = await generateSimplePdf(`Purchase Order ${po.poNumber}`, lines);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${po.poNumber}.pdf"`);
    res.send(buffer);
  })
);

export default router;
