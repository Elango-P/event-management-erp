import { Router } from 'express';
import { z } from 'zod';
import { DeliveryStatus, DeliveryType, POStatus, Role, VerificationStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode, toNumber } from '../../utils/codes';
import { NotFoundError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

const deliverySchema = z.object({
  eventId: z.string().min(1),
  poId: z.string().min(1),
  vendorId: z.string().min(1),
  deliveryType: z.nativeEnum(DeliveryType).default(DeliveryType.VENDOR_DELIVERY),
  transportProvider: z.string().optional(),
  pickupLocation: z.string().optional(),
  destination: z.string().min(2),
  pickupDate: z.string().optional(),
  expectedDeliveryDate: z.string().optional(),
  deliveryCharges: z.coerce.number().min(0).default(0),
  trackingRef: z.string().optional(),
  driverName: z.string().optional(),
  driverPhone: z.string().optional(),
  vehicleNumber: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        poItemId: z.string().min(1),
        receivedQuantity: z.coerce.number().min(0),
        damagedQuantity: z.coerce.number().min(0).default(0),
        missingQuantity: z.coerce.number().min(0).default(0),
        remarks: z.string().optional(),
      })
    )
    .optional(),
});

// Reconcile PO status: NEVER mark FULLY_DELIVERED until ALL ordered quantities are accounted for!
async function reconcilePOStatus(poId: string) {
  const po = await prisma.purchaseOrder.findUnique({
    where: { id: poId },
    include: {
      items: true,
      deliveries: {
        where: { status: { notIn: [DeliveryStatus.REJECTED, DeliveryStatus.RETURNED] } },
        include: { items: true },
      },
    },
  });
  if (!po) return;

  let anyReceived = false;
  let allAccounted = po.items.length > 0;

  for (const item of po.items) {
    const ordered = toNumber(item.quantity);
    let totalReceived = 0;
    for (const d of po.deliveries) {
      for (const di of d.items) {
        if (di.poItemId === item.id) {
          totalReceived += toNumber(di.receivedQuantity);
        }
      }
    }
    if (totalReceived > 0) anyReceived = true;
    if (totalReceived < ordered) allAccounted = false;
  }

  const targetStatus = allAccounted
    ? POStatus.FULLY_DELIVERED
    : anyReceived
    ? POStatus.PARTIALLY_DELIVERED
    : po.status;

  if (targetStatus !== po.status) {
    await prisma.purchaseOrder.update({ where: { id: poId }, data: { status: targetStatus } });
  }
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (req.user!.role === Role.VENDOR) where.vendorId = req.user!.vendorId ?? 'none';

    const data = await prisma.delivery.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        event: { select: { id: true, eventName: true, eventCode: true } },
        vendor: { select: { id: true, vendorName: true } },
        purchaseOrder: { select: { id: true, poNumber: true, status: true } },
        verifiedBy: { select: { fullName: true } },
        items: { include: { poItem: { select: { description: true, quantity: true, unit: true } } } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.PROCUREMENT_MANAGER, Role.EVENT_MANAGER, Role.OPERATIONS_STAFF, Role.VENDOR),
  validate({ body: deliverySchema }),
  asyncHandler(async (req, res) => {
    const { items, pickupDate, expectedDeliveryDate, ...rest } = req.body;
    const created = await prisma.delivery.create({
      data: {
        ...rest,
        deliveryCode: generateCode('DEL'),
        pickupDate: pickupDate ? new Date(pickupDate) : null,
        expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : null,
        status: DeliveryStatus.SCHEDULED,
        items: items?.length ? { create: items } : undefined,
      },
      include: { items: true },
    });

    await reconcilePOStatus(created.poId);
    await logAudit({
      userId: req.user!.id,
      action: 'DELIVERY_CREATED',
      entityType: 'Delivery',
      entityId: created.id,
      eventId: created.eventId,
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id/status',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.PROCUREMENT_MANAGER, Role.EVENT_MANAGER, Role.OPERATIONS_STAFF, Role.VENDOR),
  validate({
    body: z.object({
      status: z.nativeEnum(DeliveryStatus),
      verificationStatus: z.nativeEnum(VerificationStatus).optional(),
      actualDeliveryDate: z.string().optional(),
      proofUrl: z.string().optional(),
      notes: z.string().optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const existing = await prisma.delivery.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Delivery');

    const isVerifying = req.body.status === DeliveryStatus.VERIFIED || req.body.verificationStatus === VerificationStatus.VERIFIED;
    const updated = await prisma.delivery.update({
      where: { id: existing.id },
      data: {
        status: req.body.status,
        ...(req.body.verificationStatus ? { verificationStatus: req.body.verificationStatus } : {}),
        ...(req.body.actualDeliveryDate ? { actualDeliveryDate: new Date(req.body.actualDeliveryDate) } : {}),
        ...(req.body.proofUrl ? { proofUrl: req.body.proofUrl } : {}),
        ...(req.body.notes ? { notes: req.body.notes } : {}),
        ...(isVerifying ? { verifiedById: req.user!.id, verifiedAt: new Date(), verificationStatus: VerificationStatus.VERIFIED } : {}),
      },
    });

    await reconcilePOStatus(existing.poId);
    await logAudit({
      userId: req.user!.id,
      action: 'DELIVERY_STATUS_UPDATED',
      entityType: 'Delivery',
      entityId: existing.id,
      eventId: existing.eventId,
      details: req.body,
    });
    res.json({ success: true, data: updated });
  })
);

export default router;
