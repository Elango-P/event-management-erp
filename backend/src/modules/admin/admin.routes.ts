import { Router } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { parsePagination, buildPaginatedResponse } from '../../utils/pagination';
import { NotFoundError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';

const router = Router();
router.use(authenticate);

// Users management (SUPER_ADMIN & ADMIN)
router.get(
  '/users',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER),
  asyncHandler(async (req, res) => {
    const pag = parsePagination(req);
    const roleFilter = req.query.role ? (String(req.query.role) as Role) : undefined;
    const where = {
      ...(roleFilter ? { role: roleFilter } : {}),
      ...(pag.search
        ? {
            OR: [
              { fullName: { contains: pag.search, mode: 'insensitive' as const } },
              { email: { contains: pag.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: pag.skip,
        take: pag.limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          department: true,
          designation: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          company: { select: { id: true, companyName: true } },
          vendor: { select: { id: true, vendorName: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);
    res.json({ success: true, ...buildPaginatedResponse(data, total, pag) });
  })
);

router.patch(
  '/users/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate({
    body: z.object({
      role: z.nativeEnum(Role).optional(),
      isActive: z.boolean().optional(),
      department: z.string().optional(),
      designation: z.string().optional(),
      fullName: z.string().min(2).optional(),
    }),
  }),
  asyncHandler(async (req, res) => {
    const existing = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('User');

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: req.body,
      select: { id: true, email: true, fullName: true, role: true, isActive: true, department: true, designation: true },
    });

    await logAudit({
      userId: req.user!.id,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: updated.id,
      details: req.body,
    });

    res.json({ success: true, data: updated });
  })
);

// Settings
router.get(
  '/settings',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  asyncHandler(async (_req, res) => {
    const settings = await prisma.appSetting.findMany({ orderBy: { key: 'asc' } });
    res.json({ success: true, data: settings });
  })
);

router.put(
  '/settings',
  authorize(Role.SUPER_ADMIN),
  validate({
    body: z.object({
      settings: z.array(z.object({ key: z.string().min(1), value: z.string(), description: z.string().optional() })),
    }),
  }),
  asyncHandler(async (req, res) => {
    const results = await Promise.all(
      req.body.settings.map((s: { key: string; value: string; description?: string }) =>
        prisma.appSetting.upsert({
          where: { key: s.key },
          update: { value: s.value, ...(s.description ? { description: s.description } : {}) },
          create: s,
        })
      )
    );
    await logAudit({ userId: req.user!.id, action: 'SETTINGS_UPDATED', entityType: 'AppSetting', details: req.body });
    res.json({ success: true, data: results });
  })
);

// Audit logs
router.get(
  '/audit-logs',
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  asyncHandler(async (req, res) => {
    const pag = parsePagination(req);
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const where = {
      ...(eventId ? { eventId } : {}),
      ...(pag.search
        ? {
            OR: [
              { action: { contains: pag.search, mode: 'insensitive' as const } },
              { entityType: { contains: pag.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip: pag.skip,
        take: pag.limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, fullName: true, role: true, email: true } } },
      }),
      prisma.auditLog.count({ where }),
    ]);
    res.json({ success: true, ...buildPaginatedResponse(data, total, pag) });
  })
);

// Notifications (for current user)
router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const data = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    res.json({ success: true, data });
  })
);

router.patch(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.id },
      data: { isRead: true },
    });
    res.json({ success: true });
  })
);

router.patch(
  '/notifications/read-all',
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true });
  })
);

export default router;
