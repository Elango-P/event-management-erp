import { Router } from 'express';
import multer from 'multer';
import QRCode from 'qrcode';
import { z } from 'zod';
import { AttendanceStatus, ParticipantCategory, RegistrationStatus, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode } from '../../utils/codes';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { generateParticipantsExcel, parseParticipantsExcel } from '../../services/export.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authenticate);

// Never expose personal participant information to unauthorized vendors!
function blockVendors(role: Role) {
  if (role === Role.VENDOR) {
    throw new ForbiddenError('Vendors are not permitted to access participant personal information');
  }
}

const registerParticipantSchema = z.object({
  eventId: z.string().min(1),
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  employeeId: z.string().optional(),
  organization: z.string().optional(),
  designation: z.string().optional(),
  homeCity: z.string().optional(),
  emergencyContact: z.string().optional(),
  category: z.nativeEnum(ParticipantCategory).default(ParticipantCategory.GUEST),
  specialRequirements: z.string().optional(),
  notes: z.string().optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    blockVendors(req.user!.role);
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const category = req.query.category ? (String(req.query.category) as ParticipantCategory) : undefined;
    const search = req.query.search ? String(req.query.search).trim() : undefined;

    if (eventId) {
      const data = await prisma.eventParticipant.findMany({
        where: {
          eventId,
          ...(category ? { category } : {}),
          ...(search
            ? {
                participant: {
                  OR: [
                    { fullName: { contains: search, mode: 'insensitive' } },
                    { email: { contains: search, mode: 'insensitive' } },
                    { employeeId: { contains: search, mode: 'insensitive' } },
                    { homeCity: { contains: search, mode: 'insensitive' } },
                  ],
                },
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        include: {
          participant: true,
          event: { select: { id: true, eventName: true, eventCode: true } },
        },
      });
      return res.json({ success: true, data });
    }

    const globalProfiles = await prisma.participant.findMany({
      where: search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { homeCity: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { registrations: true, travelBookings: true } } },
    });
    res.json({ success: true, data: globalProfiles });
  })
);

router.post(
  '/register',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.OPERATIONS_STAFF, Role.CLIENT),
  validate({ body: registerParticipantSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body;
    const normalizedEmail = body.email.toLowerCase();

    const event = await prisma.event.findUnique({
      where: { id: body.eventId },
      select: { id: true, clientId: true },
    });
    if (!event) throw new NotFoundError('Event');
    if (req.user!.role === Role.CLIENT && event.clientId !== req.user!.companyId) {
      throw new ForbiddenError('You can only register participants for your own company events');
    }

    // Reuse existing global participant profile (no duplicates across events!)
    const participant = await prisma.participant.upsert({
      where: { email: normalizedEmail },
      update: {
        fullName: body.fullName,
        phone: body.phone,
        ...(body.employeeId ? { employeeId: body.employeeId } : {}),
        ...(body.organization ? { organization: body.organization } : {}),
        ...(body.designation ? { designation: body.designation } : {}),
        ...(body.homeCity ? { homeCity: body.homeCity } : {}),
        ...(body.emergencyContact ? { emergencyContact: body.emergencyContact } : {}),
      },
      create: {
        participantCode: generateCode('PAR'),
        fullName: body.fullName,
        email: normalizedEmail,
        phone: body.phone,
        employeeId: body.employeeId,
        organization: body.organization,
        designation: body.designation,
        homeCity: body.homeCity,
        emergencyContact: body.emergencyContact,
      },
    });

    const registration = await prisma.eventParticipant.upsert({
      where: { eventId_participantId: { eventId: body.eventId, participantId: participant.id } },
      update: { category: body.category, specialRequirements: body.specialRequirements, notes: body.notes },
      create: {
        eventId: body.eventId,
        participantId: participant.id,
        category: body.category,
        registrationStatus: RegistrationStatus.REGISTERED,
        specialRequirements: body.specialRequirements,
        notes: body.notes,
      },
      include: { participant: true },
    });

    res.status(201).json({ success: true, data: registration });
  })
);

router.get(
  '/:eventParticipantId/qr',
  asyncHandler(async (req, res) => {
    blockVendors(req.user!.role);
    const ep = await prisma.eventParticipant.findUnique({
      where: { id: req.params.eventParticipantId },
      include: { participant: true, event: { select: { eventName: true, eventCode: true } } },
    });
    if (!ep) throw new NotFoundError('Participant registration');
    const qrDataUrl = await QRCode.toDataURL(
      JSON.stringify({ token: ep.qrCodeToken, event: ep.event.eventCode, participant: ep.participant.participantCode })
    );
    res.json({ success: true, data: { qrCodeToken: ep.qrCodeToken, qrDataUrl } });
  })
);

router.post(
  '/check-in',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.OPERATIONS_STAFF),
  validate({
    body: z.object({
      qrCodeToken: z.string().optional(),
      eventParticipantId: z.string().optional(),
      action: z.enum(['CHECK_IN', 'CHECK_OUT']).default('CHECK_IN'),
    }),
  }),
  asyncHandler(async (req, res) => {
    const { qrCodeToken, eventParticipantId, action } = req.body;
    const ep = await prisma.eventParticipant.findFirst({
      where: qrCodeToken ? { qrCodeToken } : { id: eventParticipantId ?? '' },
      include: { participant: { select: { fullName: true, participantCode: true } } },
    });
    if (!ep) throw new NotFoundError('Participant registration');

    const updated = await prisma.eventParticipant.update({
      where: { id: ep.id },
      data:
        action === 'CHECK_IN'
          ? { attendanceStatus: AttendanceStatus.CHECKED_IN, checkInTime: new Date(), registrationStatus: RegistrationStatus.CONFIRMED }
          : { attendanceStatus: AttendanceStatus.CHECKED_OUT, checkOutTime: new Date() },
      include: { participant: true },
    });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/import/:eventId',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER),
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new BadRequestError('Excel file is required');
    const rows = await parseParticipantsExcel(req.file.buffer);
    let imported = 0;
    for (const r of rows) {
      const part = await prisma.participant.upsert({
        where: { email: r.email },
        update: { fullName: r.fullName, phone: r.phone },
        create: {
          participantCode: generateCode('PAR'),
          fullName: r.fullName,
          email: r.email,
          phone: r.phone,
          employeeId: r.employeeId,
          organization: r.organization,
          designation: r.designation,
          homeCity: r.homeCity,
        },
      });
      await prisma.eventParticipant.upsert({
        where: { eventId_participantId: { eventId: req.params.eventId, participantId: part.id } },
        update: {},
        create: {
          eventId: req.params.eventId,
          participantId: part.id,
          category: (Object.values(ParticipantCategory).includes(r.category as ParticipantCategory)
            ? r.category
            : ParticipantCategory.GUEST) as ParticipantCategory,
        },
      });
      imported++;
    }
    res.json({ success: true, data: { importedCount: imported } });
  })
);

router.get(
  '/export/:eventId',
  asyncHandler(async (req, res) => {
    blockVendors(req.user!.role);
    const event = await prisma.event.findUnique({ where: { id: req.params.eventId } });
    if (!event) throw new NotFoundError('Event');
    const regs = await prisma.eventParticipant.findMany({
      where: { eventId: event.id },
      include: { participant: true },
    });
    const buffer = await generateParticipantsExcel(
      event.eventName,
      regs.map((r) => ({
        participantCode: r.participant.participantCode,
        fullName: r.participant.fullName,
        employeeId: r.participant.employeeId ?? '',
        email: r.participant.email,
        phone: r.participant.phone,
        organization: r.participant.organization ?? '',
        homeCity: r.participant.homeCity ?? '',
        category: r.category,
        registrationStatus: r.registrationStatus,
        attendanceStatus: r.attendanceStatus,
      }))
    );
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${event.eventCode}-participants.xlsx"`);
    res.send(buffer);
  })
);

export default router;
