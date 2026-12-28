import { Router } from 'express';
import multer from 'multer';
import { DocumentCategory, Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { generateCode } from '../../utils/codes';
import { BadRequestError } from '../../utils/errors';
import { storeFile } from '../../services/storage.service';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024 },
});

router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const eventId = req.query.eventId ? String(req.query.eventId) : undefined;
    const category = req.query.category ? (String(req.query.category) as DocumentCategory) : undefined;
    const where: Record<string, unknown> = {};
    if (eventId) where.eventId = eventId;
    if (category) where.category = category;
    if (req.user!.role === Role.VENDOR) where.vendorId = req.user!.vendorId ?? 'none';

    const data = await prisma.document.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        event: { select: { id: true, eventName: true, eventCode: true } },
        uploadedBy: { select: { fullName: true } },
      },
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/upload',
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new BadRequestError('File is required');
    const categoryRaw = String(req.body.category ?? 'OTHER').toUpperCase();
    const category = (Object.values(DocumentCategory).includes(categoryRaw as DocumentCategory)
      ? categoryRaw
      : DocumentCategory.OTHER) as DocumentCategory;

    const stored = await storeFile(req.file.buffer, req.file.originalname, req.file.mimetype, category.toLowerCase());
    const doc = await prisma.document.create({
      data: {
        docCode: generateCode('DOC'),
        eventId: req.body.eventId || null,
        companyId: req.body.companyId || null,
        vendorId: req.body.vendorId || (req.user!.role === Role.VENDOR ? req.user!.vendorId : null),
        category,
        title: req.body.title || req.file.originalname,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        storageKey: stored.storageKey,
        storageDriver: stored.storageDriver,
        fileUrl: stored.fileUrl,
        uploadedById: req.user!.id,
        notes: req.body.notes || null,
      },
    });
    res.status(201).json({ success: true, data: doc });
  })
);

router.delete(
  '/:id',
  authorize(Role.SUPER_ADMIN, Role.ADMIN, Role.EVENT_MANAGER),
  asyncHandler(async (req, res) => {
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Document deleted' });
  })
);

export default router;
