import { Router } from 'express';
import { z } from 'zod';
import {
  BudgetCategory,
  EventCategory,
  EventStatus,
  Priority,
  RequirementStatus,
  Role,
} from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode, roundCurrency, toNumber } from '../../utils/codes';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

const createEventSchema = z.object({
  eventName: z.string().min(2),
  clientId: z.string().min(1),
  description: z.string().optional(),
  category: z.nativeEnum(EventCategory).default(EventCategory.CORPORATE),
  eventDate: z.string(),
  endDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  venueName: z.string().min(2),
  venueAddress: z.string().min(2),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().default('India'),
  expectedParticipants: z.coerce.number().int().min(0).default(0),
  contractValue: z.coerce.number().min(0).default(0),
  approvedBudget: z.coerce.number().min(0).default(0),
  assignedManagerId: z.string().optional(),
  priority: z.nativeEnum(Priority).default(Priority.MEDIUM),
  internalNotes: z.string().optional(),
});

const statusTransitionSchema = z.object({
  status: z.nativeEnum(EventStatus),
  reason: z.string().optional(),
});

const requirementSchema = z.object({
  category: z.nativeEnum(BudgetCategory),
  itemName: z.string().min(2),
  description: z.string().optional(),
  quantity: z.coerce.number().positive().default(1),
  unit: z.string().default('Unit'),
  estimatedUnitPrice: z.coerce.number().min(0).default(0),
  priority: z.nativeEnum(Priority).default(Priority.MEDIUM),
  requiredDate: z.string().optional(),
  assignedVendorId: z.string().optional().nullable(),
  status: z.nativeEnum(RequirementStatus).optional(),
});

const budgetAllocationSchema = z.object({
  category: z.nativeEnum(BudgetCategory),
  plannedBudget: z.coerce.number().min(0),
  approvedBudget: z.coerce.number().min(0),
  notes: z.string().optional(),
});

// Helper to verify row-level access
async function ensureEventAccess(eventId: string, user: NonNullable<Express.Request['user']>) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new NotFoundError('Event');
  if (user.role === Role.CLIENT && event.clientId !== user.companyId) {
    throw new ForbiddenError('You can only access your own company events');
  }
  if (user.role === Role.VENDOR) {
    const hasLink = await prisma.purchaseOrder.findFirst({
      where: { eventId, vendorId: user.vendorId ?? '' },
    });
    const hasQuote = await prisma.quotation.findFirst({
      where: { eventId, vendorId: user.vendorId ?? '' },
    });
    if (!hasLink && !hasQuote) {
      throw new ForbiddenError('You are not assigned to this event');
    }
  }
  return event;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const pag = parsePagination(req);
    const status = req.query.status ? (String(req.query.status) as EventStatus) : undefined;
    const category = req.query.category ? (String(req.query.category) as EventCategory) : undefined;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (req.user!.role === Role.CLIENT) where.clientId = req.user!.companyId ?? 'none';
    if (req.user!.role === Role.VENDOR) {
      where.OR = [
        { purchaseOrders: { some: { vendorId: req.user!.vendorId ?? 'none' } } },
        { quotations: { some: { vendorId: req.user!.vendorId ?? 'none' } } },
      ];
    }
    if (pag.search) {
      where.AND = [
        {
          OR: [
            { eventName: { contains: pag.search, mode: 'insensitive' } },
            { eventCode: { contains: pag.search, mode: 'insensitive' } },
            { city: { contains: pag.search, mode: 'insensitive' } },
            { venueName: { contains: pag.search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.event.findMany({
        where,
        skip: pag.skip,
        take: pag.limit,
        orderBy: { eventDate: 'asc' },
        include: {
          client: { select: { id: true, companyName: true, companyCode: true } },
          assignedManager: { select: { id: true, fullName: true, email: true } },
          _count: {
            select: {
              participants: true,
              purchaseOrders: true,
              tasks: true,
              requirements: true,
              deliveries: true,
            },
          },
        },
      }),
      prisma.event.count({ where }),
    ]);

    res.json({ success: true, ...buildPaginatedResponse(data, total, pag) });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    await ensureEventAccess(req.params.id, req.user!);
    const event = await prisma.event.findUnique({
      where: { id: req.params.id },
      include: {
        client: true,
        assignedManager: { select: { id: true, fullName: true, email: true, phone: true } },
        statusHistory: { orderBy: { changedAt: 'desc' }, include: { changedBy: { select: { fullName: true, role: true } } } },
        _count: {
          select: {
            requirements: true,
            quotations: true,
            purchaseOrders: true,
            deliveries: true,
            participants: true,
            travelBookings: true,
            localTransports: true,
            accommodations: true,
            tasks: true,
            expenses: true,
            clientInvoices: true,
            vendorInvoices: true,
            documents: true,
          },
        },
      },
    });

    // Compute live financial snapshot (NEVER mutates approvedBudget!)
    const [pos, vendorInvs, expenses, receipts, payments, budgets] = await Promise.all([
      prisma.purchaseOrder.findMany({
        where: { eventId: req.params.id, status: { notIn: ['CANCELLED', 'REJECTED', 'DRAFT'] } },
        select: { grandTotal: true },
      }),
      prisma.vendorInvoice.findMany({
        where: { eventId: req.params.id, status: { not: 'CANCELLED' } },
        select: { totalAmount: true, amountPaid: true, outstandingAmount: true },
      }),
      prisma.expense.findMany({
        where: { eventId: req.params.id, approvalStatus: { not: 'REJECTED' } },
        select: { totalAmount: true, category: true },
      }),
      prisma.clientReceipt.findMany({
        where: { eventId: req.params.id, status: 'CONFIRMED' },
        select: { amount: true },
      }),
      prisma.vendorPayment.findMany({
        where: { eventId: req.params.id, status: 'CONFIRMED' },
        select: { amount: true },
      }),
      prisma.budgetAllocation.findMany({ where: { eventId: req.params.id } }),
    ]);

    const committedPO = roundCurrency(pos.reduce((s, p) => s + toNumber(p.grandTotal), 0));
    const invoicedFromVendors = roundCurrency(vendorInvs.reduce((s, v) => s + toNumber(v.totalAmount), 0));
    const actualExpenses = roundCurrency(expenses.reduce((s, e) => s + toNumber(e.totalAmount), 0));
    const fundsReceived = roundCurrency(receipts.reduce((s, r) => s + toNumber(r.amount), 0));
    const vendorPaid = roundCurrency(payments.reduce((s, p) => s + toNumber(p.amount), 0));
    const vendorOutstanding = roundCurrency(vendorInvs.reduce((s, v) => s + toNumber(v.outstandingAmount), 0));
    const plannedBudgetTotal = roundCurrency(budgets.reduce((s, b) => s + toNumber(b.plannedBudget), 0));
    const contractValue = toNumber(event!.contractValue);
    const approvedBudget = toNumber(event!.approvedBudget);

    res.json({
      success: true,
      data: {
        ...event,
        financialSnapshot: {
          contractValue,
          plannedBudgetTotal,
          approvedBudget,
          fundsReceived,
          clientOutstanding: roundCurrency(Math.max(0, contractValue - fundsReceived)),
          committedPO,
          invoicedFromVendors,
          actualExpenses,
          vendorPaid,
          vendorOutstanding,
          budgetVariance: roundCurrency(approvedBudget - actualExpenses),
          estimatedProfit: roundCurrency(contractValue - approvedBudget),
          actualProfit: roundCurrency(fundsReceived - actualExpenses),
        },
      },
    });
  })
);

router.post(
  '/',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER),
  validate({ body: createEventSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const created = await prisma.event.create({
      data: {
        eventCode: generateCode('EVT'),
        eventName: body.eventName,
        clientId: body.clientId,
        description: body.description,
        category: body.category,
        eventDate: new Date(body.eventDate),
        endDate: body.endDate ? new Date(body.endDate) : null,
        startTime: body.startTime,
        endTime: body.endTime,
        venueName: body.venueName,
        venueAddress: body.venueAddress,
        city: body.city,
        state: body.state,
        country: body.country,
        expectedParticipants: body.expectedParticipants,
        contractValue: body.contractValue,
        approvedBudget: body.approvedBudget,
        assignedManagerId: body.assignedManagerId ?? null,
        createdById: req.user!.id,
        priority: body.priority,
        internalNotes: body.internalNotes,
        status: EventStatus.DRAFT,
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: EventStatus.DRAFT,
            reason: 'Event created',
            changedById: req.user!.id,
          },
        },
      },
    });
    await logAudit({
      userId: req.user!.id,
      action: 'EVENT_CREATED',
      entityType: 'Event',
      entityId: created.id,
      eventId: created.id,
      details: { eventCode: created.eventCode, approvedBudget: body.approvedBudget },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER),
  validate({ body: createEventSchema.partial() }),
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (data.eventDate) data.eventDate = new Date(data.eventDate);
    if (data.endDate) data.endDate = new Date(data.endDate);
    const updated = await prisma.event.update({ where: { id: req.params.id }, data });
    await logAudit({
      userId: req.user!.id,
      action: 'EVENT_UPDATED',
      entityType: 'Event',
      entityId: updated.id,
      eventId: updated.id,
    });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/:id/status',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.CLIENT),
  validate({ body: statusTransitionSchema }),
  asyncHandler(async (req, res) => {
    const event = await ensureEventAccess(req.params.id, req.user!);
    const { status, reason } = req.body;

    if (req.user!.role === Role.CLIENT && status !== EventStatus.PLANNING) {
      throw new ForbiddenError('Clients can only approve proposals to move to Planning');
    }
    if (status === EventStatus.CANCELLED && !reason) {
      throw new BadRequestError('A cancellation reason is required');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const ev = await tx.event.update({
        where: { id: event.id },
        data: {
          status,
          ...(status === EventStatus.CANCELLED
            ? { cancellationReason: reason, cancelledAt: new Date() }
            : {}),
        },
      });
      await tx.eventStatusHistory.create({
        data: {
          eventId: event.id,
          fromStatus: event.status,
          toStatus: status,
          reason,
          changedById: req.user!.id,
        },
      });
      return ev;
    });

    await logAudit({
      userId: req.user!.id,
      action: status === EventStatus.CANCELLED ? 'EVENT_CANCELLED' : 'EVENT_STATUS_CHANGED',
      entityType: 'Event',
      entityId: event.id,
      eventId: event.id,
      details: { fromStatus: event.status, toStatus: status, reason },
    });

    res.json({ success: true, data: updated });
  })
);

// Requirements
router.get(
  '/:id/requirements',
  asyncHandler(async (req, res) => {
    await ensureEventAccess(req.params.id, req.user!);
    const data = await prisma.eventRequirement.findMany({
      where: { eventId: req.params.id },
      orderBy: { createdAt: 'desc' },
      include: {
        assignedVendor: { select: { id: true, vendorName: true, vendorCode: true } },
        _count: { select: { quotations: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/:id/requirements',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.PROCUREMENT_MANAGER, Role.CLIENT),
  validate({ body: requirementSchema }),
  asyncHandler(async (req, res) => {
    await ensureEventAccess(req.params.id, req.user!);
    const { quantity, estimatedUnitPrice, requiredDate, ...rest } = req.body;
    const estimatedTotal = roundCurrency(quantity * estimatedUnitPrice);
    const created = await prisma.eventRequirement.create({
      data: {
        ...rest,
        reqCode: generateCode('REQ'),
        eventId: req.params.id,
        quantity,
        estimatedUnitPrice,
        estimatedTotal,
        requiredDate: requiredDate ? new Date(requiredDate) : null,
      },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id/requirements/:reqId',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.PROCUREMENT_MANAGER),
  validate({ body: requirementSchema.partial() }),
  asyncHandler(async (req, res) => {
    const existing = await prisma.eventRequirement.findUnique({ where: { id: req.params.reqId } });
    if (!existing) throw new NotFoundError('Requirement');
    const qty = req.body.quantity ?? toNumber(existing.quantity);
    const price = req.body.estimatedUnitPrice ?? toNumber(existing.estimatedUnitPrice);
    const updated = await prisma.eventRequirement.update({
      where: { id: existing.id },
      data: {
        ...req.body,
        estimatedTotal: roundCurrency(qty * price),
        ...(req.body.requiredDate ? { requiredDate: new Date(req.body.requiredDate) } : {}),
      },
    });
    res.json({ success: true, data: updated });
  })
);

// Budget Allocations (separate planned, approved, committed, invoiced, actual, paid, outstanding)
router.get(
  '/:id/budget',
  asyncHandler(async (req, res) => {
    await ensureEventAccess(req.params.id, req.user!);
    const [allocations, requirements, expenses, vendorInvoices] = await Promise.all([
      prisma.budgetAllocation.findMany({ where: { eventId: req.params.id }, orderBy: { category: 'asc' } }),
      prisma.eventRequirement.findMany({ where: { eventId: req.params.id } }),
      prisma.expense.findMany({ where: { eventId: req.params.id, approvalStatus: { not: 'REJECTED' } } }),
      prisma.vendorInvoice.findMany({ where: { eventId: req.params.id, status: { not: 'CANCELLED' } } }),
    ]);

    const categoryRows = allocations.map((a) => {
      const catExpenses = expenses.filter((e) => e.category === a.category);
      const actualExpense = roundCurrency(catExpenses.reduce((s, e) => s + toNumber(e.totalAmount), 0));
      const estimatedReq = roundCurrency(
        requirements.filter((r) => r.category === a.category).reduce((s, r) => s + toNumber(r.estimatedTotal), 0)
      );
      const approvedBudget = toNumber(a.approvedBudget);
      return {
        ...a,
        plannedBudget: toNumber(a.plannedBudget),
        approvedBudget,
        estimatedRequirements: estimatedReq,
        actualExpense,
        variance: roundCurrency(approvedBudget - actualExpense),
      };
    });

    res.json({
      success: true,
      data: {
        categories: categoryRows,
        totals: {
          plannedBudget: roundCurrency(categoryRows.reduce((s, r) => s + r.plannedBudget, 0)),
          approvedBudget: roundCurrency(categoryRows.reduce((s, r) => s + r.approvedBudget, 0)),
          actualExpense: roundCurrency(categoryRows.reduce((s, r) => s + r.actualExpense, 0)),
          totalVendorInvoiced: roundCurrency(vendorInvoices.reduce((s, v) => s + toNumber(v.totalAmount), 0)),
          totalVendorPaid: roundCurrency(vendorInvoices.reduce((s, v) => s + toNumber(v.amountPaid), 0)),
          totalVendorOutstanding: roundCurrency(vendorInvoices.reduce((s, v) => s + toNumber(v.outstandingAmount), 0)),
        },
      },
    });
  })
);

router.put(
  '/:id/budget',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.ACCOUNTANT),
  validate({ body: budgetAllocationSchema }),
  asyncHandler(async (req, res) => {
    await ensureEventAccess(req.params.id, req.user!);
    const { category, plannedBudget, approvedBudget, notes } = req.body;
    const saved = await prisma.budgetAllocation.upsert({
      where: { eventId_category: { eventId: req.params.id, category } },
      update: { plannedBudget, approvedBudget, notes },
      create: { eventId: req.params.id, category, plannedBudget, approvedBudget, notes },
    });
    await logAudit({
      userId: req.user!.id,
      action: 'BUDGET_ALLOCATION_UPDATED',
      entityType: 'BudgetAllocation',
      entityId: saved.id,
      eventId: req.params.id,
      details: { category, plannedBudget, approvedBudget },
    });
    res.json({ success: true, data: saved });
  })
);

// Activity History for an event
router.get(
  '/:id/activity',
  asyncHandler(async (req, res) => {
    await ensureEventAccess(req.params.id, req.user!);
    const data = await prisma.auditLog.findMany({
      where: { eventId: req.params.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { user: { select: { fullName: true, role: true } } },
    });
    res.json({ success: true, data });
  })
);

export default router;
