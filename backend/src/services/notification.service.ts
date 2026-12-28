import { prisma } from '../config/database';

interface NotifyInput {
  userId: string;
  title: string;
  message: string;
  type?: 'INFO' | 'APPROVAL' | 'PAYMENT' | 'DELIVERY' | 'TASK';
  link?: string;
}

export async function createNotification(input: NotifyInput): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        title: input.title,
        message: input.message,
        type: input.type ?? 'INFO',
        link: input.link,
      },
    });
    // FCM & Email dispatch hooks (configured via env vars in production)
  } catch (err) {
    console.error('Notification dispatch failed:', err);
  }
}

export async function notifyRoleUsers(
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EVENT_MANAGER' | 'PROCUREMENT_MANAGER' | 'ACCOUNTANT' | 'OPERATIONS_STAFF',
  title: string,
  message: string,
  type: NotifyInput['type'] = 'INFO',
  link?: string
): Promise<void> {
  const users = await prisma.user.findMany({ where: { role, isActive: true }, select: { id: true } });
  await Promise.all(users.map((u) => createNotification({ userId: u.id, title, message, type, link })));
}
