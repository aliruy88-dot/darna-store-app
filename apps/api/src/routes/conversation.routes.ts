import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { sendCreated, sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { conversationCreateSchema, messageCreateSchema } from '../schemas/conversation';
import { idParamSchema } from '../schemas/common';
import { getRequiredPathParam } from '../lib/request';
import { sanitizePlainText } from '../lib/sanitize';
import { AppError } from '../errors/app-error';

export const conversationRouter = Router();

conversationRouter.use(requireAuth);

conversationRouter.post(
  '/',
  validate({ body: conversationCreateSchema }),
  asyncHandler(async (req, res) => {
    const { productId } = req.body as { productId: string };
    const product = await prisma.product.findFirst({
      where: { id: productId, isActive: true },
      include: { seller: true },
    });
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
    }

    let sellerId = product.sellerId;
    if (!sellerId) {
      const storeSeller = await prisma.user.findFirst({
        where: {
          isActive: true,
          isStoreSeller: true,
          role: { in: ['ADMIN', 'MODERATOR'] },
        },
        orderBy: { createdAt: 'asc' },
      });
      if (!storeSeller) {
        throw new AppError(409, 'STORE_SELLER_UNAVAILABLE', 'No store seller is currently available');
      }
      sellerId = storeSeller.id;
    } else {
      const seller = await prisma.user.findFirst({
        where: { id: sellerId, isActive: true },
      });
      if (!seller) {
        throw new AppError(409, 'SELLER_UNAVAILABLE', 'The product seller is currently unavailable');
      }
    }

    if (sellerId === req.user!.id) {
      throw new AppError(409, 'CANNOT_MESSAGE_SELF', 'You cannot start a conversation with yourself');
    }

    const conversation = await prisma.conversation.upsert({
      where: {
        buyerId_sellerId_productId: {
          buyerId: req.user!.id,
          sellerId,
          productId: product.id,
        },
      },
      update: {},
      create: {
        buyerId: req.user!.id,
        sellerId,
        productId: product.id,
      },
      include: {
        buyer: { select: { id: true, name: true } },
        seller: { select: { id: true, name: true } },
        product: { select: { id: true, sku: true, nameAr: true, nameEn: true, images: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    sendCreated(res, conversation);
  }),
);

conversationRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ buyerId: req.user!.id }, { sellerId: req.user!.id }],
      },
      include: {
        buyer: { select: { id: true, name: true } },
        seller: { select: { id: true, name: true } },
        product: { select: { id: true, sku: true, nameAr: true, nameEn: true, images: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    sendSuccess(res, conversations);
  }),
);

conversationRouter.get(
  '/:id/messages',
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const conversationId = getRequiredPathParam(req.params.id, 'conversation id');
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [{ buyerId: req.user!.id }, { sellerId: req.user!.id }],
      },
      select: { id: true },
    });
    if (!conversation) {
      throw new AppError(404, 'CONVERSATION_NOT_FOUND', 'Conversation was not found');
    }

    const messages = await prisma.message.findMany({
      where: { conversationId: conversation.id },
      include: {
        sender: { select: { id: true, name: true, role: true } },
      },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    sendSuccess(res, messages);
  }),
);

conversationRouter.post(
  '/:id/messages',
  validate({ params: idParamSchema, body: messageCreateSchema }),
  asyncHandler(async (req, res) => {
    const conversationId = getRequiredPathParam(req.params.id, 'conversation id');
    const body = req.body as { text?: string; imageUrl?: string };
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [{ buyerId: req.user!.id }, { sellerId: req.user!.id }],
      },
      select: { id: true },
    });
    if (!conversation) {
      throw new AppError(404, 'CONVERSATION_NOT_FOUND', 'Conversation was not found');
    }

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.message.create({
        data: {
          conversationId: conversation.id,
          senderId: req.user!.id,
          text: body.text ? sanitizePlainText(body.text) : null,
          imageUrl: body.imageUrl ?? null,
        },
        include: {
          sender: { select: { id: true, name: true, role: true } },
        },
      });
      await tx.conversation.update({
        where: { id: conversation.id },
        data: { updatedAt: new Date() },
      });
      return created;
    });

    sendCreated(res, message);
  }),
);
