import { Router } from 'express';
import { z } from 'zod';
import {
  ApprovalStatus,
  BudgetCategory,
  InvoiceStatus,
  InvoiceType,
  PaymentConfirmationStatus,
  PaymentMethod,
  Role,
  VerificationStatus,
} from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode, roundCurrency, toNumber } from '../../utils/codes';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';
import { generateSimplePdf } from '../../services/export.service';

const router = Router();
router.use(authenticate);

// ======================== EXPENSES (prevents duplicate PO/VendorInvoice accounting!) ========================

const expenseSchema = z.object({
  eventId: z.string().min(1),
  vendorId: z.string().optional().nullable(),
  poId: z.string().optional().nullable(),
  vendorInvoiceId: z.string().optional().nullable(),
  category: z.nativeEnum(BudgetCategory),
  description: z.string().min(2),
  invoiceRef: z.string().optional(),
  expenseDate: z.string().optional(),
  amountBeforeTax: z.coerce.number().min(0),
  taxAmount: z.coerce.number().min(0).default(0),
});

router.get(
  '/expenses',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.ACCOUNTANT, Role.PROCUREMENT_MANAGER, Role.OPERATIONS_STAFF),
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const data = await prisma.expense.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { expenseDate: 'desc' },
      include: {
        event: { select: { id: true, eventName: true, eventCode: true } },
        vendor: { select: { id: true, vendorName: true } },
        purchaseOrder: { select: { id: true, poNumber: true } },
        createdBy: { select: { fullName: true } },
        approvedBy: { select: { fullName: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/expenses',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.ACCOUNTANT, Role.OPERATIONS_STAFF),
  validate({ body: expenseSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    // Deduplication check: prevent recording an expense against an already recognized vendor invoice
    if (body.vendorInvoiceId) {
      const duplicate = await prisma.expense.findUnique({ where: { vendorInvoiceId: body.vendorInvoiceId } });
      if (duplicate) {
        throw new ConflictError('An expense has already been recognized for this vendor invoice (preventing double counting)');
      }
    }

    const totalAmount = roundCurrency(body.amountBeforeTax + body.taxAmount);
    const created = await prisma.expense.create({
      data: {
        expenseCode: generateCode('EXP'),
        eventId: body.eventId,
        vendorId: body.vendorId ?? null,
        poId: body.poId ?? null,
        vendorInvoiceId: body.vendorInvoiceId ?? null,
        category: body.category,
        description: body.description,
        invoiceRef: body.invoiceRef,
        expenseDate: body.expenseDate ? new Date(body.expenseDate) : new Date(),
        amountBeforeTax: body.amountBeforeTax,
        taxAmount: body.taxAmount,
        totalAmount,
        approvalStatus: ApprovalStatus.PENDING,
        createdById: req.user!.id,
      },
    });
    await logAudit({ userId: req.user!.id, action: 'EXPENSE_CREATED', entityType: 'Expense', entityId: created.id, eventId: created.eventId });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/expenses/:id/approve',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  validate({ body: z.object({ approvalStatus: z.enum(['APPROVED', 'REJECTED']) }) }),
  asyncHandler(async (req, res) => {
    const updated = await prisma.expense.update({
      where: { id: req.params.id },
      data: {
        approvalStatus: req.body.approvalStatus as ApprovalStatus,
        approvedById: req.user!.id,
        approvedAt: new Date(),
      },
    });
    await logAudit({ userId: req.user!.id, action: `EXPENSE_${req.body.approvalStatus}`, entityType: 'Expense', entityId: updated.id, eventId: updated.eventId });
    res.json({ success: true, data: updated });
  })
);

// ======================== CLIENT INVOICES ========================

const clientInvoiceSchema = z.object({
  clientId: z.string().min(1),
  eventId: z.string().min(1),
  invoiceType: z.nativeEnum(InvoiceType).default(InvoiceType.PARTIAL),
  dueDate: z.string(),
  serviceDescription: z.string().min(2),
  subtotal: z.coerce.number().min(0),
  discount: z.coerce.number().min(0).default(0),
  gstPercent: z.coerce.number().min(0).max(100).default(18),
  notes: z.string().optional(),
});

router.get(
  '/client-invoices',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT, Role.EVENT_MANAGER, Role.CLIENT),
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (req.user!.role === Role.CLIENT) where.clientId = req.user!.companyId ?? 'none';

    const data = await prisma.clientInvoice.findMany({
      where,
      orderBy: { invoiceDate: 'desc' },
      include: {
        client: { select: { id: true, companyName: true, gstNumber: true } },
        event: { select: { id: true, eventName: true, eventCode: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/client-invoices',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  validate({ body: clientInvoiceSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const taxable = Math.max(0, body.subtotal - body.discount);
    const gstAmount = roundCurrency((taxable * body.gstPercent) / 100);
    const grandTotal = roundCurrency(taxable + gstAmount);

    const created = await prisma.clientInvoice.create({
      data: {
        invoiceNumber: generateCode('CINV'),
        clientId: body.clientId,
        eventId: body.eventId,
        invoiceType: body.invoiceType,
        dueDate: new Date(body.dueDate),
        serviceDescription: body.serviceDescription,
        subtotal: body.subtotal,
        discount: body.discount,
        gstPercent: body.gstPercent,
        gstAmount,
        grandTotal,
        amountPaid: 0,
        outstandingAmount: grandTotal,
        status: InvoiceStatus.ISSUED,
        notes: body.notes,
      },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.get(
  '/client-invoices/:id/pdf',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT, Role.EVENT_MANAGER, Role.CLIENT),
  asyncHandler(async (req, res) => {
    const inv = await prisma.clientInvoice.findUnique({
      where: { id: req.params.id },
      include: { client: true, event: true },
    });
    if (!inv) throw new NotFoundError('Client Invoice');
    if (req.user!.role === Role.CLIENT && inv.clientId !== req.user!.companyId) {
      throw new ForbiddenError('Cannot download another client invoice');
    }
    const buf = await generateSimplePdf(`Tax Invoice ${inv.invoiceNumber}`, [
      `Client: ${inv.client.companyName} | GSTIN: ${inv.client.gstNumber ?? 'N/A'}`,
      `Billing Address: ${inv.client.billingAddress}`,
      `Event: ${inv.event.eventCode} — ${inv.event.eventName}`,
      `Invoice Type: ${inv.invoiceType} | Status: ${inv.status}`,
      '---',
      `Service Description: ${inv.serviceDescription}`,
      '---',
      `Subtotal: ₹${toNumber(inv.subtotal).toLocaleString('en-IN')}`,
      `Discount: ₹${toNumber(inv.discount).toLocaleString('en-IN')}`,
      `GST (${toNumber(inv.gstPercent)}%): ₹${toNumber(inv.gstAmount).toLocaleString('en-IN')}`,
      `GRAND TOTAL: ₹${toNumber(inv.grandTotal).toLocaleString('en-IN')}`,
      `Amount Paid: ₹${toNumber(inv.amountPaid).toLocaleString('en-IN')}`,
      `Outstanding: ₹${toNumber(inv.outstandingAmount).toLocaleString('en-IN')}`,
    ]);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${inv.invoiceNumber}.pdf"`);
    res.send(buf);
  })
);

// ======================== VENDOR INVOICES ========================

const vendorInvoiceSchema = z.object({
  vendorId: z.string().min(1),
  eventId: z.string().min(1),
  poId: z.string().optional().nullable(),
  invoiceNumber: z.string().min(2),
  dueDate: z.string(),
  subtotal: z.coerce.number().min(0),
  taxAmount: z.coerce.number().min(0).default(0),
  itemsSummary: z.string().optional(),
  category: z.nativeEnum(BudgetCategory).default(BudgetCategory.MISCELLANEOUS),
  notes: z.string().optional(),
});

router.get(
  '/vendor-invoices',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT, Role.PROCUREMENT_MANAGER, Role.EVENT_MANAGER, Role.VENDOR),
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (req.user!.role === Role.VENDOR) where.vendorId = req.user!.vendorId ?? 'none';

    const data = await prisma.vendorInvoice.findMany({
      where,
      orderBy: { invoiceDate: 'desc' },
      include: {
        vendor: { select: { id: true, vendorName: true } },
        event: { select: { id: true, eventName: true, eventCode: true } },
        purchaseOrder: { select: { id: true, poNumber: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/vendor-invoices',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT, Role.VENDOR),
  validate({ body: vendorInvoiceSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const vendorId = req.user!.role === Role.VENDOR ? req.user!.vendorId! : body.vendorId;
    const totalAmount = roundCurrency(body.subtotal + body.taxAmount);

    const created = await prisma.vendorInvoice.create({
      data: {
        invoiceNumber: body.invoiceNumber,
        vendorId,
        eventId: body.eventId,
        poId: body.poId ?? null,
        dueDate: new Date(body.dueDate),
        subtotal: body.subtotal,
        taxAmount: body.taxAmount,
        totalAmount,
        amountPaid: 0,
        outstandingAmount: totalAmount,
        itemsSummary: body.itemsSummary,
        notes: body.notes,
        verificationStatus: VerificationStatus.PENDING,
        status: InvoiceStatus.ISSUED,
      },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/vendor-invoices/:id/verify',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  validate({ body: z.object({ recognizeExpense: z.boolean().default(true), category: z.nativeEnum(BudgetCategory).default(BudgetCategory.MISCELLANEOUS) }) }),
  asyncHandler(async (req, res) => {
    const inv = await prisma.vendorInvoice.findUnique({ where: { id: req.params.id } });
    if (!inv) throw new NotFoundError('Vendor Invoice');

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.vendorInvoice.update({
        where: { id: inv.id },
        data: { verificationStatus: VerificationStatus.VERIFIED },
      });
      if (req.body.recognizeExpense) {
        const existingExp = await tx.expense.findUnique({ where: { vendorInvoiceId: inv.id } });
        if (!existingExp) {
          await tx.expense.create({
            data: {
              expenseCode: generateCode('EXP'),
              eventId: inv.eventId,
              vendorId: inv.vendorId,
              poId: inv.poId,
              vendorInvoiceId: inv.id,
              category: req.body.category,
              description: `Recognized from Vendor Invoice ${inv.invoiceNumber}`,
              invoiceRef: inv.invoiceNumber,
              amountBeforeTax: inv.subtotal,
              taxAmount: inv.taxAmount,
              totalAmount: inv.totalAmount,
              approvalStatus: ApprovalStatus.APPROVED,
              createdById: req.user!.id,
              approvedById: req.user!.id,
              approvedAt: new Date(),
            },
          });
        }
      }
      return updated;
    });
    res.json({ success: true, data: result });
  })
);

// ======================== PAYMENTS & RECEIPTS (confirmed only by authorized user!) ========================

const receiptSchema = z.object({
  clientId: z.string().min(1),
  eventId: z.string().min(1),
  invoiceId: z.string().optional().nullable(),
  amount: z.coerce.number().positive(),
  paymentDate: z.string().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.BANK_TRANSFER),
  transactionRef: z.string().optional(),
  notes: z.string().optional(),
});

router.get(
  '/client-receipts',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT, Role.EVENT_MANAGER, Role.CLIENT),
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (req.user!.role === Role.CLIENT) where.clientId = req.user!.companyId ?? 'none';

    const data = await prisma.clientReceipt.findMany({
      where,
      orderBy: { paymentDate: 'desc' },
      include: {
        client: { select: { companyName: true } },
        event: { select: { eventName: true, eventCode: true } },
        invoice: { select: { invoiceNumber: true } },
        confirmedBy: { select: { fullName: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/client-receipts',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  validate({ body: receiptSchema }),
  asyncHandler(async (req, res) => {
    const created = await prisma.clientReceipt.create({
      data: {
        ...req.body,
        receiptNumber: generateCode('RCPT'),
        paymentDate: req.body.paymentDate ? new Date(req.body.paymentDate) : new Date(),
        status: PaymentConfirmationStatus.PENDING, // Never completed until confirmed!
      },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/client-receipts/:id/confirm',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  asyncHandler(async (req, res) => {
    const rcpt = await prisma.clientReceipt.findUnique({ where: { id: req.params.id } });
    if (!rcpt) throw new NotFoundError('Client receipt');
    if (rcpt.status === PaymentConfirmationStatus.CONFIRMED) {
      throw new BadRequestError('Receipt is already confirmed');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const r = await tx.clientReceipt.update({
        where: { id: rcpt.id },
        data: { status: PaymentConfirmationStatus.CONFIRMED, confirmedById: req.user!.id, confirmedAt: new Date() },
      });
      if (rcpt.invoiceId) {
        const inv = await tx.clientInvoice.findUnique({ where: { id: rcpt.invoiceId } });
        if (inv) {
          const newPaid = roundCurrency(toNumber(inv.amountPaid) + toNumber(rcpt.amount));
          const outstanding = roundCurrency(Math.max(0, toNumber(inv.grandTotal) - newPaid));
          await tx.clientInvoice.update({
            where: { id: inv.id },
            data: {
              amountPaid: newPaid,
              outstandingAmount: outstanding,
              status: outstanding === 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID,
            },
          });
        }
      }
      return r;
    });
    await logAudit({ userId: req.user!.id, action: 'CLIENT_RECEIPT_CONFIRMED', entityType: 'ClientReceipt', entityId: rcpt.id, eventId: rcpt.eventId });
    res.json({ success: true, data: updated });
  })
);

const vendorPaymentSchema = z.object({
  vendorId: z.string().min(1),
  eventId: z.string().min(1),
  invoiceId: z.string().optional().nullable(),
  amount: z.coerce.number().positive(),
  paymentDate: z.string().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.BANK_TRANSFER),
  transactionRef: z.string().optional(),
  bankReference: z.string().optional(),
  notes: z.string().optional(),
});

router.get(
  '/vendor-payments',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT, Role.PROCUREMENT_MANAGER, Role.VENDOR),
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (req.user!.role === Role.VENDOR) where.vendorId = req.user!.vendorId ?? 'none';

    const data = await prisma.vendorPayment.findMany({
      where,
      orderBy: { paymentDate: 'desc' },
      include: {
        vendor: { select: { vendorName: true } },
        event: { select: { eventName: true, eventCode: true } },
        invoice: { select: { invoiceNumber: true } },
        confirmedBy: { select: { fullName: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/vendor-payments',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  validate({ body: vendorPaymentSchema }),
  asyncHandler(async (req, res) => {
    const created = await prisma.vendorPayment.create({
      data: {
        ...req.body,
        paymentNumber: generateCode('VPAY'),
        paymentDate: req.body.paymentDate ? new Date(req.body.paymentDate) : new Date(),
        status: PaymentConfirmationStatus.PENDING,
      },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/vendor-payments/:id/confirm',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  asyncHandler(async (req, res) => {
    const pay = await prisma.vendorPayment.findUnique({ where: { id: req.params.id } });
    if (!pay) throw new NotFoundError('Vendor payment');
    if (pay.status === PaymentConfirmationStatus.CONFIRMED) {
      throw new BadRequestError('Payment is already confirmed');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.vendorPayment.update({
        where: { id: pay.id },
        data: { status: PaymentConfirmationStatus.CONFIRMED, confirmedById: req.user!.id, confirmedAt: new Date() },
      });
      if (pay.invoiceId) {
        const inv = await tx.vendorInvoice.findUnique({ where: { id: pay.invoiceId } });
        if (inv) {
          const newPaid = roundCurrency(toNumber(inv.amountPaid) + toNumber(pay.amount));
          const outstanding = roundCurrency(Math.max(0, toNumber(inv.totalAmount) - newPaid));
          await tx.vendorInvoice.update({
            where: { id: inv.id },
            data: {
              amountPaid: newPaid,
              outstandingAmount: outstanding,
              status: outstanding === 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID,
            },
          });
        }
      }
      return p;
    });
    await logAudit({ userId: req.user!.id, action: 'VENDOR_PAYMENT_CONFIRMED', entityType: 'VendorPayment', entityId: pay.id, eventId: pay.eventId });
    res.json({ success: true, data: updated });
  })
);

export default router;
