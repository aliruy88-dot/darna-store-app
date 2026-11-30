import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { sendCreated, sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth, requireRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { postCreateSchema, postModerationSchema } from '../schemas/community';
import { idParamSchema, postQuerySchema } from '../schemas/common';
import { sanitizePlainText, sanitizeRichText } from '../lib/sanitize';
import { AppError } from '../errors/app-error';
import { getRequiredPathParam } from '../lib/request';

export const communityRouter = Router();

communityRouter.get(
  '/posts',
  validate({ query: postQuerySchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as {
      page: number;
      limit: number;
      search?: string;
      userId?: string;
    };
    const where: Prisma.CommunityPostWhereInput = {
      status: 'APPROVED',
      ...(query.userId ? { userId: query.userId } : {}),
      ...(query.search
        ? {
            OR: [
              { titleAr: { contains: query.search, mode: 'insensitive' } },
              { titleEn: { contains: query.search, mode: 'insensitive' } },
              { contentAr: { contains: query.search, mode: 'insensitive' } },
              { contentEn: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [posts, total] = await prisma.$transaction([
      prisma.communityPost.findMany({
        where,
        include: {
          images: true,
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.communityPost.count({ where }),
    ]);
    sendSuccess(res, posts, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

communityRouter.post(
  '/posts',
  requireAuth,
  validate({ body: postCreateSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      titleAr: string;
      titleEn: string;
      contentAr: string;
      contentEn: string;
      images: string[];
    };

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const todayCount = await prisma.communityPost.count({
      where: { userId: req.user!.id, createdAt: { gte: startOfDay } },
    });
    if (todayCount >= 3) {
      throw new AppError(429, 'POST_DAILY_LIMIT', 'You can create at most 3 community posts per day');
    }

    const titleAr = sanitizePlainText(body.titleAr);
    const titleEn = sanitizePlainText(body.titleEn);
    const contentAr = sanitizeRichText(body.contentAr);
    const contentEn = sanitizeRichText(body.contentEn);
    if (!titleAr || !titleEn || !contentAr || !contentEn) {
      throw new AppError(422, 'INVALID_CONTENT', 'Post content cannot be empty after sanitization');
    }

    const post = await prisma.communityPost.create({
      data: {
        userId: req.user!.id,
        titleAr,
        titleEn,
        contentAr,
        contentEn,
        images: { create: body.images.map((url) => ({ url })) },
      },
      include: { images: true },
    });
    sendCreated(res, post);
  }),
);

communityRouter.get(
  '/posts/mine',
  requireAuth,
  validate({ query: postQuerySchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; limit: number };
    const where: Prisma.CommunityPostWhereInput = { userId: req.user!.id };
    const [posts, total] = await prisma.$transaction([
      prisma.communityPost.findMany({
        where,
        include: { images: true },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.communityPost.count({ where }),
    ]);
    sendSuccess(res, posts, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

communityRouter.get(
  '/posts/:id',
  requireAuth,
  requireRoles('ADMIN', 'MODERATOR'),
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const post = await prisma.communityPost.findUnique({
      where: { id: getRequiredPathParam(req.params.id, 'post id') },
      include: { images: true, user: { select: { id: true, name: true, email: true } } },
    });
    if (!post) {
      throw new AppError(404, 'POST_NOT_FOUND', 'Community post was not found');
    }
    sendSuccess(res, post);
  }),
);

communityRouter.patch(
  '/posts/:id/moderate',
  requireAuth,
  requireRoles('ADMIN', 'MODERATOR'),
  validate({ params: idParamSchema, body: postModerationSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      status: 'APPROVED' | 'REJECTED' | 'PENDING';
      rejectionReason?: string | null;
    };
    const post = await prisma.communityPost.update({
      where: { id: getRequiredPathParam(req.params.id, 'post id') },
      data: {
        status: body.status,
        rejectionReason: body.status === 'REJECTED' ? sanitizePlainText(body.rejectionReason ?? '') : null,
      },
      include: { images: true, user: { select: { id: true, name: true } } },
    });

    await prisma.notification.create({
      data: {
        userId: post.userId,
        type: 'COMMUNITY',
        titleAr: body.status === 'APPROVED' ? 'تمت الموافقة على منشورك' : 'تم رفض منشورك',
        titleEn: body.status === 'APPROVED' ? 'Your post was approved' : 'Your post was rejected',
        messageAr:
          body.status === 'APPROVED'
            ? post.titleAr
            : `سبب الرفض: ${post.rejectionReason ?? 'لم يذكر سبب'}`,
        messageEn:
          body.status === 'APPROVED'
            ? post.titleEn
            : `Rejection reason: ${post.rejectionReason ?? 'Not specified'}`,
      },
    });
    sendSuccess(res, post);
  }),
);

communityRouter.delete(
  '/posts/:id',
  requireAuth,
  requireRoles('ADMIN', 'MODERATOR'),
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const post = await prisma.communityPost.findUnique({
      where: { id: getRequiredPathParam(req.params.id, 'post id') },
    });
    if (!post) {
      throw new AppError(404, 'POST_NOT_FOUND', 'Community post was not found');
    }
    await prisma.communityPost.delete({ where: { id: post.id } });
    sendSuccess(res, { deleted: true });
  }),
);
