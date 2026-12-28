import { Router } from 'express';
import { z } from 'zod';
import { BookingStatus, PaymentStatus, Role, TransportStatus, TravelMode, TripType } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode, roundCurrency, toNumber } from '../../utils/codes';
import { ConflictError, ForbiddenError } from '../../utils/errors';

const router = Router();
router.use(authenticate);

function blockVendors(role: Role) {
  if (role === Role.VENDOR) {
    throw new ForbiddenError('Vendors cannot access participant travel, transport, or accommodation records');
  }
}

// ======================== TRAVEL BOOKINGS ========================

const travelSchema = z.object({
  eventId: z.string().min(1),
  participantId: z.string().min(1),
  origin: z.string().min(2),
  destination: z.string().min(2),
  tripType: z.nativeEnum(TripType).default(TripType.ONE_WAY),
  departureDate: z.string(),
  departureTime: z.string().optional(),
  arrivalDate: z.string().optional(),
  arrivalTime: z.string().optional(),
  travelMode: z.nativeEnum(TravelMode).default(TravelMode.FLIGHT),
  transportProvider: z.string().optional(),
  bookingRef: z.string().optional(),
  ticketNumber: z.string().optional(),
  seatNumber: z.string().optional(),
  bookingStatus: z.nativeEnum(BookingStatus).default(BookingStatus.PENDING),
  cost: z.coerce.number().min(0).default(0),
  isReimbursable: z.boolean().default(false),
  notes: z.string().optional(),
});

router.get(
  '/bookings',
  asyncHandler(async (req, res) => {
    blockVendors(req.user!.role);
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const data = await prisma.travelBooking.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { departureDate: 'asc' },
      include: {
        participant: { select: { id: true, participantCode: true, fullName: true, phone: true, homeCity: true } },
        event: { select: { id: true, eventName: true, eventCode: true, city: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/summary/:eventId',
  asyncHandler(async (req, res) => {
    blockVendors(req.user!.role);
    const [bookings, participantsCount] = await Promise.all([
      prisma.travelBooking.findMany({ where: { eventId: req.params.eventId } }),
      prisma.eventParticipant.count({ where: { eventId: req.params.eventId } }),
    ]);

    const byOrigin: Record<string, number> = {};
    let totalCost = 0;
    let confirmed = 0;
    let pending = 0;
    let cancelled = 0;

    for (const b of bookings) {
      byOrigin[b.origin] = (byOrigin[b.origin] ?? 0) + 1;
      if (b.bookingStatus !== 'CANCELLED') totalCost += toNumber(b.cost);
      if (b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'BOOKED') confirmed++;
      else if (b.bookingStatus === 'PENDING') pending++;
      else if (b.bookingStatus === 'CANCELLED') cancelled++;
    }

    const uniqueBookedParticipants = new Set(bookings.filter((b) => b.bookingStatus !== 'CANCELLED').map((b) => b.participantId)).size;

    res.json({
      success: true,
      data: {
        totalParticipants: participantsCount,
        participantsTravelling: uniqueBookedParticipants,
        yetToBook: Math.max(0, participantsCount - uniqueBookedParticipants),
        confirmedTickets: confirmed,
        pendingTickets: pending,
        cancelledBookings: cancelled,
        totalExpenditure: roundCurrency(totalCost),
        originBreakdown: Object.entries(byOrigin).map(([origin, count]) => ({ origin, count })),
      },
    });
  })
);

router.post(
  '/bookings',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.OPERATIONS_STAFF),
  validate({ body: travelSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const created = await prisma.travelBooking.create({
      data: {
        ...body,
        travelCode: generateCode('TRV'),
        departureDate: new Date(body.departureDate),
        arrivalDate: body.arrivalDate ? new Date(body.arrivalDate) : null,
      },
      include: { participant: { select: { fullName: true, participantCode: true } } },
    });
    res.status(201).json({ success: true, data: created });
  })
);

// ======================== LOCAL TRANSPORTATION (with overlap prevention) ========================

const transportSchema = z.object({
  eventId: z.string().min(1),
  groupLabel: z.string().optional(),
  pickupLocation: z.string().min(2),
  dropLocation: z.string().min(2),
  pickupTime: z.string(),
  dropTime: z.string(),
  vehicleType: z.string().min(2),
  vehicleReg: z.string().min(3),
  driverName: z.string().min(2),
  driverContact: z.string().min(6),
  transportProvider: z.string().optional(),
  capacity: z.coerce.number().int().min(1).default(4),
  cost: z.coerce.number().min(0).default(0),
  passengerIds: z.array(z.string()).default([]),
  notes: z.string().optional(),
});

router.get(
  '/local-transport',
  asyncHandler(async (req, res) => {
    blockVendors(req.user!.role);
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const data = await prisma.localTransport.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { pickupTime: 'asc' },
      include: {
        event: { select: { id: true, eventName: true, eventCode: true } },
        passengers: {
          include: {
            eventParticipant: {
              include: { participant: { select: { fullName: true, phone: true, participantCode: true } } },
            },
          },
        },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/local-transport',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.OPERATIONS_STAFF),
  validate({ body: transportSchema }),
  asyncHandler(async (req, res) => {
    const { passengerIds, pickupTime, dropTime, ...rest } = req.body;
    const start = new Date(pickupTime);
    const end = new Date(dropTime);

    // Prevent overlapping vehicle assignments!
    const overlap = await prisma.localTransport.findFirst({
      where: {
        vehicleReg: { equals: rest.vehicleReg, mode: 'insensitive' },
        status: { not: TransportStatus.CANCELLED },
        AND: [{ pickupTime: { lt: end } }, { dropTime: { gt: start } }],
      },
    });
    if (overlap) {
      throw new ConflictError(
        `Scheduling conflict: Vehicle ${rest.vehicleReg} is already assigned (${overlap.transportCode}) during that time window`
      );
    }

    const created = await prisma.localTransport.create({
      data: {
        ...rest,
        transportCode: generateCode('TRN'),
        pickupTime: start,
        dropTime: end,
        status: TransportStatus.ASSIGNED,
        passengers: passengerIds.length
          ? { create: passengerIds.map((id: string) => ({ eventParticipantId: id })) }
          : undefined,
      },
      include: { passengers: true },
    });
    res.status(201).json({ success: true, data: created });
  })
);

// ======================== ACCOMMODATION ========================

const accommodationSchema = z.object({
  eventId: z.string().min(1),
  hotelName: z.string().min(2),
  hotelAddress: z.string().min(2),
  checkInDate: z.string(),
  checkOutDate: z.string(),
  roomType: z.string().min(2),
  roomNumber: z.string().optional(),
  maxGuests: z.coerce.number().int().min(1).default(2),
  bookingRef: z.string().optional(),
  bookingCost: z.coerce.number().min(0).default(0),
  paymentStatus: z.nativeEnum(PaymentStatus).default(PaymentStatus.UNPAID),
  guestEventParticipantIds: z.array(z.string()).default([]),
  notes: z.string().optional(),
});

router.get(
  '/accommodations',
  asyncHandler(async (req, res) => {
    blockVendors(req.user!.role);
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const data = await prisma.accommodation.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { checkInDate: 'asc' },
      include: {
        event: { select: { id: true, eventName: true, eventCode: true } },
        guests: {
          include: {
            eventParticipant: {
              include: { participant: { select: { fullName: true, phone: true, participantCode: true } } },
            },
          },
        },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/accommodations',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.OPERATIONS_STAFF),
  validate({ body: accommodationSchema }),
  asyncHandler(async (req, res) => {
    const { guestEventParticipantIds, checkInDate, checkOutDate, ...rest } = req.body;
    const created = await prisma.accommodation.create({
      data: {
        ...rest,
        accommodationCode: generateCode('ACC'),
        checkInDate: new Date(checkInDate),
        checkOutDate: new Date(checkOutDate),
        guests: guestEventParticipantIds.length
          ? { create: guestEventParticipantIds.map((id: string) => ({ eventParticipantId: id })) }
          : undefined,
      },
      include: { guests: true },
    });
    res.status(201).json({ success: true, data: created });
  })
);

export default router;
