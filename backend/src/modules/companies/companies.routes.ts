import { Router } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode } from '../../utils/codes';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';
import { ForbiddenError, NotFoundError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

const companySchema = z.object({
  companyName: z.string().min(2),
  contactPerson: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  billingAddress: z.string().min(4),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().default('India'),
  gstNumber: z.string().optional(),
  panNumber: z.string().optional(),
  website: z.string().optional(),
  notes: z.string().optional(),
});

router.get(
  '/',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.ACCOUNTANT, Role.CLIENT),
  asyncHandler(async (req, res) => {
    const pag = parsePagination(req);
    const where = {
      ...(req.user!.role === Role.CLIENT && req.user!.companyId ? { id: req.user!.companyId } : {}),
      ...(pag.search
        ? {
            OR: [
              { companyName: { contains: pag.search, mode: 'insensitive' as const } },
              { companyCode: { contains: pag.search, mode: 'insensitive' as const } },
              { contactPerson: { contains: pag.search, mode: 'insensitive' as const } },
              { gstNumber: { contains: pag.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip: pag.skip,
        take: pag.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { events: true, clientInvoices: true } },
        },
      }),
      prisma.company.count({ where }),
    ]);
    res.json({ success: true, ...buildPaginatedResponse(data, total, pag) });
  })
);

router.get(
  '/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.ACCOUNTANT, Role.CLIENT),
  asyncHandler(async (req, res) => {
    if (req.user!.role === Role.CLIENT && req.user!.companyId !== req.params.id) {
      throw new ForbiddenError('Cannot access another company profile');
    }
    const company = await prisma.company.findUnique({
      where: { id: req.params.id },
      include: {
        events: { orderBy: { eventDate: 'desc' } },
        contactLogs: { orderBy: { contactAt: 'desc' }, include: { user: { select: { fullName: true } } } },
        documents: { orderBy: { createdAt: 'desc' } },
        clientInvoices: { orderBy: { invoiceDate: 'desc' } },
      },
    });
    if (!company) throw new NotFoundError('Company');
    res.json({ success: true, data: company });
  })
);

router.post(
  '/',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate({ body: companySchema }),
  asyncHandler(async (req, res) => {
    const created = await prisma.company.create({
      data: { ...req.body, companyCode: generateCode('CMP') },
    });
    await logAudit({ userId: req.user!.id, action: 'COMPANY_CREATED', entityType: 'Company', entityId: created.id });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate({ body: companySchema.partial().extend({ isActive: z.boolean().optional() }) }),
  asyncHandler(async (req, res) => {
    const updated = await prisma.company.update({ where: { id: req.params.id }, data: req.body });
    await logAudit({ userId: req.user!.id, action: 'COMPANY_UPDATED', entityType: 'Company', entityId: updated.id });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/:id/contacts',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER),
  validate({
    body: z.object({
      channel: z.enum(['EMAIL', 'PHONE', 'MEETING', 'WHATSAPP']),
      subject: z.string().min(2),
      summary: z.string().min(2),
    }),
  }),
  asyncHandler(async (req, res) => {
    const log = await prisma.companyContactLog.create({
      data: { companyId: req.params.id, userId: req.user!.id, ...req.body },
    });
    res.status(201).json({ success: true, data: log });
  })
);

export default router;
