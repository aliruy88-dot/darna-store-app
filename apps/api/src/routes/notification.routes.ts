import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { sendCreated, sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth, requireRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { notificationCreateSchema } from '../schemas/community';
import { idParamSchema, paginationSchema } from '../schemas/common';
import { sanitizePlainText } from '../lib/sanitize';
import { AppError } from '../errors/app-error';
import { getRequiredPathParam } from '../lib/request';

export const notificationRouter = Router();

notificationRouter.use(requireAuth);

notificationRouter.get(
  '/',
  validate({ query: paginationSchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; limit: number };
    const where = { userId: req.user!.id };
    const [notifications, total, unread] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { ...where, isRead: false } }),
    ]);
    sendSuccess(res, notifications, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      unread,
    });
  }),
);

notificationRouter.patch(
  '/:id/read',
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const existing = await prisma.notification.findFirst({
      where: { id: getRequiredPathParam(req.params.id, 'notification id'), userId: req.user!.id },
    });
    if (!existing) {
      throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification was not found');
    }
    const notification = await prisma.notification.update({
      where: { id: existing.id },
      data: { isRead: true },
    });
    sendSuccess(res, notification);
  }),
);

notificationRouter.patch(
  '/read-all',
  asyncHandler(async (req, res) => {
    const result = await prisma.notification.updateMany({
      where: { userId: req.user!.id, isRead: false },
      data: { isRead: true },
    });
    sendSuccess(res, { updated: result.count });
  }),
);

export const adminNotificationRouter = Router();

adminNotificationRouter.use(requireAuth, requireRoles('ADMIN', 'MODERATOR'));

adminNotificationRouter.post(
  '/',
  validate({ body: notificationCreateSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      userId?: string;
      type: 'SYSTEM' | 'ORDER' | 'COMMUNITY';
      titleAr: string;
      titleEn: string;
      messageAr: string;
      messageEn: string;
    };
    const recipients = body.userId
      ? await prisma.user.findMany({ where: { id: body.userId }, select: { id: true } })
      : await prisma.user.findMany({ select: { id: true } });

    if (body.userId && recipients.length === 0) {
      throw new AppError(404, 'USER_NOT_FOUND', 'Notification recipient was not found');
    }

    const result = await prisma.notification.createMany({
      data: recipients.map((recipient) => ({
        userId: recipient.id,
        type: body.type,
        titleAr: sanitizePlainText(body.titleAr),
        titleEn: sanitizePlainText(body.titleEn),
        messageAr: sanitizePlainText(body.messageAr),
        messageEn: sanitizePlainText(body.messageEn),
      })),
    });
    sendCreated(res, { created: result.count });
  }),
);
