import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth, requireRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { cartItemSchema } from '../schemas/cart';
import { AppError } from '../errors/app-error';
import { getRequiredPathParam } from '../lib/request';

export const cartRouter = Router();

cartRouter.use(requireAuth, requireRoles('CUSTOMER'));

cartRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user!.id },
      include: {
        items: {
          include: { product: { include: { category: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    sendSuccess(res, cart ?? { items: [] });
  }),
);

cartRouter.put(
  '/items',
  validate({ body: cartItemSchema }),
  asyncHandler(async (req, res) => {
    const { productId, quantity } = req.body as { productId: string; quantity: number };
    const product = await prisma.product.findFirst({ where: { id: productId, isActive: true } });
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
    }
    if (product.stock < quantity) {
      throw new AppError(409, 'INSUFFICIENT_STOCK', 'Requested quantity is not available');
    }

    const cart = await prisma.cart.upsert({
      where: { userId: req.user!.id },
      update: {},
      create: { userId: req.user!.id },
    });

    await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      update: { quantity },
      create: { cartId: cart.id, productId, quantity },
    });

    const updated = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: { items: { include: { product: true } } },
    });
    sendSuccess(res, updated);
  }),
);

cartRouter.delete(
  '/items/:productId',
  asyncHandler(async (req, res) => {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user!.id } });
    if (cart) {
      await prisma.cartItem.deleteMany({
        where: {
          cartId: cart.id,
          productId: getRequiredPathParam(req.params.productId, 'product id'),
        },
      });
    }
    sendSuccess(res, { deleted: true });
  }),
);

cartRouter.delete(
  '/',
  asyncHandler(async (req, res) => {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user!.id } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    sendSuccess(res, { deleted: true });
  }),
);
