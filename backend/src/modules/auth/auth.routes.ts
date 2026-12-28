import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { ConflictError, UnauthorizedError } from '../../utils/errors';
import { logAudit } from '../../services/audit.service';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  phone: z.string().optional(),
  role: z.nativeEnum(Role).optional(),
  companyId: z.string().optional(),
  vendorId: z.string().optional(),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

function signAccessToken(user: { id: string; email: string; role: Role }) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

function signRefreshToken(user: { id: string; email: string; role: Role }) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

router.post(
  '/login',
  validate({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        company: { select: { id: true, companyName: true } },
        vendor: { select: { id: true, vendorName: true } },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.$transaction([
      prisma.refreshToken.create({
        data: { tokenHash: hashToken(refreshToken), userId: user.id, expiresAt },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
    ]);

    await logAudit({
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          department: user.department,
          designation: user.designation,
          phone: user.phone,
          companyId: user.companyId,
          vendorId: user.vendorId,
          company: user.company,
          vendor: user.vendor,
        },
      },
    });
  })
);

router.post(
  '/register',
  authenticate,
  authorize(Role.SUPER_ADMIN, Role.ADMIN),
  validate({ body: registerSchema }),
  asyncHandler(async (req, res) => {
    const { email, password, fullName, phone, role, companyId, vendorId } = req.body;
    const normalized = email.toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email: normalized } });
    if (exists) throw new ConflictError('A user with this email already exists');

    const requestedRole: Role = role ?? Role.OPERATIONS_STAFF;
    if (requestedRole === Role.SUPER_ADMIN && req.user!.role !== Role.SUPER_ADMIN) {
      throw new UnauthorizedError('Only Super Admin can create Super Admin accounts');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        email: normalized,
        passwordHash,
        fullName,
        phone,
        role: requestedRole,
        companyId: companyId ?? null,
        vendorId: vendorId ?? null,
      },
      select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
    });

    await logAudit({
      userId: req.user!.id,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: created.id,
      details: { email: created.email, role: created.role },
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/refresh',
  validate({ body: refreshSchema }),
  asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    let payload: { sub: string; email: string; role: Role; type: string };
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as typeof payload;
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
    if (payload.type !== 'refresh') {
      throw new UnauthorizedError('Invalid token type');
    }

    const hash = hashToken(refreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hash } });
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Refresh token revoked or expired');
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) throw new UnauthorizedError('User inactive');

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);

    await prisma.$transaction([
      prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } }),
      prisma.refreshToken.create({
        data: {
          tokenHash: hashToken(newRefreshToken),
          userId: user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    res.json({
      success: true,
      data: { accessToken: newAccessToken, refreshToken: newRefreshToken },
    });
  })
);

router.post(
  '/logout',
  validate({ body: refreshSchema }),
  asyncHandler(async (req, res) => {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(req.body.refreshToken) },
      data: { revoked: true },
    });
    res.json({ success: true, message: 'Logged out successfully' });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        department: true,
        designation: true,
        role: true,
        isActive: true,
        companyId: true,
        vendorId: true,
        lastLoginAt: true,
        company: { select: { id: true, companyName: true } },
        vendor: { select: { id: true, vendorName: true } },
      },
    });
    res.json({ success: true, data: user });
  })
);

export default router;
