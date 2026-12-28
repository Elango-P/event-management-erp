import { Router } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { roundCurrency, toNumber } from '../../utils/codes';
import { NotFoundError } from '../../utils/errors';
import { generateSimplePdf } from '../../services/export.service';

const router = Router();
router.use(authenticate);

// Role-specific dashboard metrics
router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const role = req.user!.role;
    const eventFilter: Record<string, unknown> = {};
    if (role === Role.CLIENT) eventFilter.clientId = req.user!.companyId ?? 'none';
    if (role === Role.VENDOR) {
      eventFilter.OR = [
        { purchaseOrders: { some: { vendorId: req.user!.vendorId ?? 'none' } } },
        { quotations: { some: { vendorId: req.user!.vendorId ?? 'none' } } },
      ];
    }

    const [
      events,
      pos,
      expenses,
      clientReceipts,
      vendorInvoices,
      pendingDeliveries,
      participantsCount,
      pendingPOApprovals,
      pendingExpenseApprovals,
      recentAudits,
    ] = await Promise.all([
      prisma.event.findMany({
        where: eventFilter,
        include: { client: { select: { companyName: true } } },
        orderBy: { eventDate: 'asc' },
      }),
      prisma.purchaseOrder.findMany({ where: { status: { notIn: ['CANCELLED', 'REJECTED', 'DRAFT'] } } }),
      prisma.expense.findMany({ where: { approvalStatus: { not: 'REJECTED' } } }),
      prisma.clientReceipt.findMany({ where: { status: 'CONFIRMED' } }),
      prisma.vendorInvoice.findMany({ where: { status: { not: 'CANCELLED' } } }),
      prisma.delivery.count({ where: { status: { in: ['NOT_SCHEDULED', 'SCHEDULED', 'PICKED_UP', 'IN_TRANSIT'] } } }),
      prisma.eventParticipant.count(),
      prisma.purchaseOrder.count({ where: { status: 'PENDING_APPROVAL' } }),
      prisma.expense.count({ where: { approvalStatus: 'PENDING' } }),
      prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { fullName: true, role: true } } },
      }),
    ]);

    const totalContractValue = roundCurrency(events.reduce((s, e) => s + toNumber(e.contractValue), 0));
    const totalPlannedBudget = roundCurrency(events.reduce((s, e) => s + toNumber(e.approvedBudget), 0));
    const totalFundsReceived = roundCurrency(clientReceipts.reduce((s, r) => s + toNumber(r.amount), 0));
    const totalCommittedPO = roundCurrency(pos.reduce((s, p) => s + toNumber(p.grandTotal), 0));
    const totalActualExpenses = roundCurrency(expenses.reduce((s, e) => s + toNumber(e.totalAmount), 0));
    const vendorOutstanding = roundCurrency(vendorInvoices.reduce((s, v) => s + toNumber(v.outstandingAmount), 0));
    const clientOutstanding = roundCurrency(Math.max(0, totalContractValue - totalFundsReceived));

    const statusCounts: Record<string, number> = {};
    for (const e of events) statusCounts[e.status] = (statusCounts[e.status] ?? 0) + 1;

    const expenseByCategory: Record<string, number> = {};
    for (const exp of expenses) {
      expenseByCategory[exp.category] = roundCurrency((expenseByCategory[exp.category] ?? 0) + toNumber(exp.totalAmount));
    }

    res.json({
      success: true,
      data: {
        role,
        kpis: {
          totalEvents: events.length,
          upcomingEvents: events.filter((e) => !['COMPLETED', 'CLOSED', 'CANCELLED'].includes(e.status) && new Date(e.eventDate) > new Date()).length,
          ongoingEvents: events.filter((e) => ['PLANNING', 'PROCUREMENT', 'EXECUTION'].includes(e.status)).length,
          completedEvents: events.filter((e) => ['COMPLETED', 'CLOSED'].includes(e.status)).length,
          totalContractValue,
          totalFundsReceived,
          totalPlannedBudget,
          totalCommittedPO,
          totalActualExpenses,
          vendorOutstanding,
          clientOutstanding,
          pendingDeliveries,
          totalParticipants: participantsCount,
          estimatedProfit: roundCurrency(totalContractValue - totalPlannedBudget),
          actualProfit: roundCurrency(totalFundsReceived - totalActualExpenses),
          pendingApprovals: pendingPOApprovals + pendingExpenseApprovals,
        },
        charts: {
          eventStatus: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
          expenseBreakdown: Object.entries(expenseByCategory).map(([category, amount]) => ({ category, amount })),
          financialOverview: [
            { metric: 'Contract', amount: totalContractValue },
            { metric: 'Received', amount: totalFundsReceived },
            { metric: 'Budget', amount: totalPlannedBudget },
            { metric: 'Committed PO', amount: totalCommittedPO },
            { metric: 'Expenses', amount: totalActualExpenses },
          ],
        },
        upcomingCalendar: events.slice(0, 6).map((e) => ({
          id: e.id,
          eventCode: e.eventCode,
          eventName: e.eventName,
          clientName: e.client.companyName,
          eventDate: e.eventDate,
          city: e.city,
          status: e.status,
          approvedBudget: toNumber(e.approvedBudget),
        })),
        recentActivities: recentAudits,
      },
    });
  })
);

// Explicit report answering ALL 18 Core Business Questions for any event!
router.get(
  '/event/:eventId/answers',
  asyncHandler(async (req, res) => {
    const event = await prisma.event.findUnique({
      where: { id: req.params.eventId },
      include: {
        budgets: true,
        quotations: { where: { status: 'SELECTED' }, include: { vendor: { select: { vendorName: true } } } },
        purchaseOrders: { include: { vendor: { select: { vendorName: true } }, items: true } },
        deliveries: { include: { items: true, vendor: { select: { vendorName: true } } } },
        participants: { include: { participant: true } },
        travelBookings: { include: { participant: { select: { fullName: true } } } },
        localTransports: { include: { passengers: { include: { eventParticipant: { include: { participant: { select: { fullName: true } } } } } } } },
        accommodations: { include: { guests: { include: { eventParticipant: { include: { participant: { select: { fullName: true } } } } } } } },
        expenses: { where: { approvalStatus: { not: 'REJECTED' } } },
        vendorInvoices: { where: { status: { not: 'CANCELLED' } }, include: { vendor: { select: { vendorName: true } } } },
        clientReceipts: { where: { status: 'CONFIRMED' } },
        vendorPayments: { where: { status: 'CONFIRMED' }, include: { vendor: { select: { vendorName: true } } } },
      },
    });
    if (!event) throw new NotFoundError('Event');

    const totalReceived = roundCurrency(event.clientReceipts.reduce((s, r) => s + toNumber(r.amount), 0));
    const totalExpenses = roundCurrency(event.expenses.reduce((s, e) => s + toNumber(e.totalAmount), 0));
    const totalVendorOutstanding = roundCurrency(event.vendorInvoices.reduce((s, v) => s + toNumber(v.outstandingAmount), 0));
    const totalTravelCost = roundCurrency(event.travelBookings.reduce((s, t) => s + toNumber(t.cost), 0));
    const totalStayCost = roundCurrency(event.accommodations.reduce((s, a) => s + toNumber(a.bookingCost), 0));
    const participantCount = event.participants.length || 1;

    const paidByVendor: Record<string, number> = {};
    for (const p of event.vendorPayments) {
      paidByVendor[p.vendor.vendorName] = roundCurrency((paidByVendor[p.vendor.vendorName] ?? 0) + toNumber(p.amount));
    }

    res.json({
      success: true,
      data: {
        eventCode: event.eventCode,
        eventName: event.eventName,
        answers: {
          q1_moneyAllocated: toNumber(event.approvedBudget),
          q2_moneyReceived: totalReceived,
          q3_categoryAllocations: event.budgets.map((b) => ({
            category: b.category,
            planned: toNumber(b.plannedBudget),
            approved: toNumber(b.approvedBudget),
          })),
          q4_selectedVendors: event.quotations.map((q) => ({
            vendor: q.vendor.vendorName,
            item: q.itemDescription,
            amount: toNumber(q.totalAmount),
            reason: q.selectionReason,
          })),
          q5_purchasedItems: event.purchaseOrders.flatMap((po) =>
            po.items.map((i) => ({ poNumber: po.poNumber, description: i.description, qty: toNumber(i.quantity), total: toNumber(i.lineTotal) }))
          ),
          q6_approvedPOs: event.purchaseOrders.filter((po) => ['APPROVED', 'SENT_TO_VENDOR', 'ACCEPTED', 'PARTIALLY_DELIVERED', 'FULLY_DELIVERED', 'COMPLETED'].includes(po.status)).map((po) => ({
            poNumber: po.poNumber,
            vendor: po.vendor.vendorName,
            status: po.status,
            grandTotal: toNumber(po.grandTotal),
          })),
          q7_deliveredItems: event.deliveries.filter((d) => ['DELIVERED', 'VERIFIED'].includes(d.status)).map((d) => ({
            deliveryCode: d.deliveryCode,
            vendor: d.vendor.vendorName,
            status: d.status,
            actualDeliveryDate: d.actualDeliveryDate,
          })),
          q8_pendingItems: event.deliveries.filter((d) => ['NOT_SCHEDULED', 'SCHEDULED', 'PICKED_UP', 'IN_TRANSIT'].includes(d.status)).map((d) => ({
            deliveryCode: d.deliveryCode,
            vendor: d.vendor.vendorName,
            status: d.status,
            expectedDeliveryDate: d.expectedDeliveryDate,
          })),
          q9_transportationProviders: [
            ...event.deliveries.filter((d) => d.transportProvider).map((d) => ({ type: 'Goods Logistics', provider: d.transportProvider })),
            ...event.localTransports.filter((t) => t.transportProvider).map((t) => ({ type: 'Passenger Transport', provider: t.transportProvider })),
          ],
          q10_participantsCount: event.participants.length,
          q11_q12_travelOrigins: event.travelBookings.map((t) => ({
            participant: t.participant.fullName,
            origin: t.origin,
            destination: t.destination,
            mode: t.travelMode,
            status: t.bookingStatus,
          })),
          q13_localTransportAndStay: {
            localTransports: event.localTransports.length,
            hotelRooms: event.accommodations.length,
          },
          q14_spendPerParticipant: roundCurrency((totalTravelCost + totalStayCost) / participantCount),
          q15_paidPerVendor: paidByVendor,
          q16_outstandingAmount: {
            clientOutstanding: roundCurrency(Math.max(0, toNumber(event.contractValue) - totalReceived)),
            vendorOutstanding: totalVendorOutstanding,
          },
          q17_totalEventExpenses: totalExpenses,
          q18_finalProfitOrLoss: roundCurrency(totalReceived - totalExpenses),
        },
      },
    });
  })
);

router.get(
  '/event/:eventId/pdf',
  asyncHandler(async (req, res) => {
    const event = await prisma.event.findUnique({
      where: { id: req.params.eventId },
      include: { client: true, expenses: true, clientReceipts: { where: { status: 'CONFIRMED' } }, participants: true },
    });
    if (!event) throw new NotFoundError('Event');

    const received = event.clientReceipts.reduce((s, r) => s + toNumber(r.amount), 0);
    const expenses = event.expenses.filter((e) => e.approvalStatus !== 'REJECTED').reduce((s, e) => s + toNumber(e.totalAmount), 0);

    const buf = await generateSimplePdf(`Event Financial Report — ${event.eventCode}`, [
      `Event: ${event.eventName}`,
      `Client: ${event.client.companyName}`,
      `Venue: ${event.venueName}, ${event.city}`,
      `Status: ${event.status}`,
      '---',
      `Contract Value: ₹${toNumber(event.contractValue).toLocaleString('en-IN')}`,
      `Approved Budget: ₹${toNumber(event.approvedBudget).toLocaleString('en-IN')}`,
      `Funds Received: ₹${roundCurrency(received).toLocaleString('en-IN')}`,
      `Total Expenses: ₹${roundCurrency(expenses).toLocaleString('en-IN')}`,
      `Net Profit / Loss: ₹${roundCurrency(received - expenses).toLocaleString('en-IN')}`,
      `Registered Participants: ${event.participants.length}`,
    ]);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${event.eventCode}-report.pdf"`);
    res.send(buf);
  })
);

export default router;
