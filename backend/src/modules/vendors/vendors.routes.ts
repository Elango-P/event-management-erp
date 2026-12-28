import { Router } from 'express';
import { z } from 'zod';
import { BudgetCategory, Role, VendorApprovalStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode, roundCurrency, toNumber } from '../../utils/codes';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';
import { ForbiddenError, NotFoundError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

const vendorSchema = z.object({
  vendorName: z.string().min(2),
  businessName: z.string().min(2),
  contactPerson: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email(),
  address: z.string().min(4),
  city: z.string().optional(),
  state: z.string().optional(),
  gstNumber: z.string().optional(),
  panNumber: z.string().optional(),
  bankName: z.string().optional(),
  bankAccountNo: z.string().optional(),
  bankIfsc: z.string().optional(),
  bankBranch: z.string().optional(),
  categories: z.array(z.nativeEnum(BudgetCategory)).default([]),
  servicesOffered: z.string().optional(),
  paymentTerms: z.string().optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  notes: z.string().optional(),
});

router.get(
  '/',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.PROCUREMENT_MANAGER, Role.ACCOUNTANT, Role.OPERATIONS_STAFF, Role.VENDOR),
  asyncHandler(async (req, res) => {
    const pag = parsePagination(req);
    const category = req.query.category ? (String(req.query.category) as BudgetCategory) : undefined;
    const status = req.query.approvalStatus ? (String(req.query.approvalStatus) as VendorApprovalStatus) : undefined;

    const where = {
      ...(req.user!.role === Role.VENDOR && req.user!.vendorId ? { id: req.user!.vendorId } : {}),
      ...(category ? { categories: { has: category } } : {}),
      ...(status ? { approvalStatus: status } : {}),
      ...(pag.search
        ? {
            OR: [
              { vendorName: { contains: pag.search, mode: 'insensitive' as const } },
              { businessName: { contains: pag.search, mode: 'insensitive' as const } },
              { vendorCode: { contains: pag.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [vendors, total] = await Promise.all([
      prisma.vendor.findMany({
        where,
        skip: pag.skip,
        take: pag.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { quotations: true, purchaseOrders: true, deliveries: true } },
          vendorInvoices: { select: { totalAmount: true, amountPaid: true, outstandingAmount: true, status: true } },
        },
      }),
      prisma.vendor.count({ where }),
    ]);

    const enriched = vendors.map((v) => {
      const activeInvoices = v.vendorInvoices.filter((i) => i.status !== 'CANCELLED');
      const totalBilled = roundCurrency(activeInvoices.reduce((s, i) => s + toNumber(i.totalAmount), 0));
      const totalPaid = roundCurrency(activeInvoices.reduce((s, i) => s + toNumber(i.amountPaid), 0));
      const outstandingBalance = roundCurrency(activeInvoices.reduce((s, i) => s + toNumber(i.outstandingAmount), 0));
      const { vendorInvoices: _omitted, ...rest } = v;
      return { ...rest, totalBilled, totalPaid, outstandingBalance };
    });

    res.json({ success: true, ...buildPaginatedResponse(enriched, total, pag) });
  })
);

router.get(
  '/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.PROCUREMENT_MANAGER, Role.ACCOUNTANT, Role.VENDOR),
  asyncHandler(async (req, res) => {
    if (req.user!.role === Role.VENDOR && req.user!.vendorId !== req.params.id) {
      throw new ForbiddenError('Cannot access another vendor profile');
    }
    const vendor = await prisma.vendor.findUnique({
      where: { id: req.params.id },
      include: {
        quotations: { orderBy: { quotationDate: 'desc' }, include: { event: { select: { eventName: true, eventCode: true } } } },
        purchaseOrders: { orderBy: { poDate: 'desc' }, include: { event: { select: { eventName: true, eventCode: true } } } },
        vendorInvoices: { orderBy: { invoiceDate: 'desc' } },
        vendorPayments: { orderBy: { paymentDate: 'desc' } },
        deliveries: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!vendor) throw new NotFoundError('Vendor');
    res.json({ success: true, data: vendor });
  })
);

router.post(
  '/',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.PROCUREMENT_MANAGER),
  validate({ body: vendorSchema }),
  asyncHandler(async (req, res) => {
    const created = await prisma.vendor.create({
      data: {
        ...req.body,
        vendorCode: generateCode('VND'),
        approvalStatus: req.user!.role === Role.PROCUREMENT_MANAGER ? VendorApprovalStatus.PENDING : VendorApprovalStatus.APPROVED,
      },
    });
    await logAudit({ userId: req.user!.id, action: 'VENDOR_CREATED', entityType: 'Vendor', entityId: created.id });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.PROCUREMENT_MANAGER, Role.VENDOR),
  validate({ body: vendorSchema.partial().extend({ isActive: z.boolean().optional() }) }),
  asyncHandler(async (req, res) => {
    if (req.user!.role === Role.VENDOR && req.user!.vendorId !== req.params.id) {
      throw new ForbiddenError('You can only edit your own vendor profile');
    }
    const updated = await prisma.vendor.update({ where: { id: req.params.id }, data: req.body });
    await logAudit({ userId: req.user!.id, action: 'VENDOR_UPDATED', entityType: 'Vendor', entityId: updated.id });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/:id/approval',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate({ body: z.object({ approvalStatus: z.nativeEnum(VendorApprovalStatus), notes: z.string().optional() }) }),
  asyncHandler(async (req, res) => {
    const updated = await prisma.vendor.update({
      where: { id: req.params.id },
      data: { approvalStatus: req.body.approvalStatus, ...(req.body.notes ? { notes: req.body.notes } : {}) },
    });
    await logAudit({ userId: req.user!.id, action: 'VENDOR_APPROVAL_UPDATED', entityType: 'Vendor', entityId: updated.id, details: req.body });
    res.json({ success: true, data: updated });
  })
);

export default router;
