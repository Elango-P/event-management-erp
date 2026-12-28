import { Router } from 'express';
import { z } from 'zod';
import { Priority, Role, TaskStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { generateCode } from '../../utils/codes';
import { NotFoundError } from '../../utils/errors';

const router = Router();
router.use(authenticate);

const taskSchema = z.object({
  eventId: z.string().min(1),
  title: z.string().min(2),
  description: z.string().optional(),
  assignedToId: z.string().optional().nullable(),
  department: z.string().optional(),
  priority: z.nativeEnum(Priority).default(Priority.MEDIUM),
  startDate: z.string().optional(),
  dueDate: z.string(),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.PENDING),
  completionNotes: z.string().optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const status = req.query.status ? (String(req.query.status) as TaskStatus) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (status) where.status = status;
    if (req.user!.role === Role.OPERATIONS_STAFF) {
      where.assignedToId = req.user!.id;
    }

    const data = await prisma.eventTask.findMany({
      where,
      orderBy: [{ dueDate: 'asc' }, { priority: 'desc' }],
      include: {
        event: { select: { id: true, eventName: true, eventCode: true } },
        assignedTo: { select: { id: true, fullName: true, role: true } },
        comments: { include: { user: { select: { fullName: true } } }, orderBy: { createdAt: 'asc' } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.PROCUREMENT_MANAGER),
  validate({ body: taskSchema }),
  asyncHandler(async (req, res) => {
    const { startDate, dueDate, ...rest } = req.body;
    const created = await prisma.eventTask.create({
      data: {
        ...rest,
        taskCode: generateCode('TSK'),
        startDate: startDate ? new Date(startDate) : null,
        dueDate: new Date(dueDate),
        createdById: req.user!.id,
      },
      include: { assignedTo: { select: { fullName: true } } },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER, Role.PROCUREMENT_MANAGER, Role.OPERATIONS_STAFF),
  validate({ body: taskSchema.partial() }),
  asyncHandler(async (req, res) => {
    const existing = await prisma.eventTask.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Task');
    const data = { ...req.body };
    if (data.dueDate) data.dueDate = new Date(data.dueDate);
    if (data.startDate) data.startDate = new Date(data.startDate);
    const updated = await prisma.eventTask.update({ where: { id: existing.id }, data });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/:id/comments',
  validate({ body: z.object({ content: z.string().min(1) }) }),
  asyncHandler(async (req, res) => {
    const comment = await prisma.taskComment.create({
      data: { taskId: req.params.id, userId: req.user!.id, content: req.body.content },
      include: { user: { select: { fullName: true } } },
    });
    res.status(201).json({ success: true, data: comment });
  })
);

export default router;
