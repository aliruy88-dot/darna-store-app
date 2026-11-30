import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { sendCreated, sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth, requireRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { checkoutSchema, orderStatusUpdateSchema } from '../schemas/order';
import { idParamSchema, orderQuerySchema } from '../schemas/common';
import { AppError } from '../errors/app-error';
import { getRequiredPathParam } from '../lib/request';
import { sanitizePlainText } from '../lib/sanitize';

export const orderRouter = Router();

orderRouter.use(requireAuth);

orderRouter.post(
  '/checkout',
  requireRoles('CUSTOMER'),
  validate({ body: checkoutSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      items?: Array<{ productId: string; quantity: number }>;
      shippingAddress: {
        fullName: string;
        phone: string;
        city: string;
        area: string;
        street: string;
        building?: string;
        notes?: string;
      };
      paymentMethod: 'COD' | 'ELECTRONIC';
      notes?: string;
    };

    let items = body.items;
    if (!items || items.length === 0) {
      const cart = await prisma.cart.findUnique({
        where: { userId: req.user!.id },
        include: { items: true },
      });
      items = cart?.items.map((item) => ({ productId: item.productId, quantity: item.quantity })) ?? [];
    }
    if (items.length === 0) {
      throw new AppError(422, 'EMPTY_CART', 'Cart is empty');
    }

    const uniqueItems = new Map<string, number>();
    for (const item of items) {
      uniqueItems.set(item.productId, (uniqueItems.get(item.productId) ?? 0) + item.quantity);
    }
    if ([...uniqueItems.values()].some((quantity) => quantity > 100)) {
      throw new AppError(422, 'INVALID_QUANTITY', 'A product quantity cannot exceed 100');
    }

    const productIds = [...uniqueItems.keys()];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: { category: true },
    });
    if (products.length !== productIds.length) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'One or more products were not found');
    }

    const orderItems: Array<{
      productId: string;
      nameAr: string;
      nameEn: string;
      image: string | null;
      unitPrice: Prisma.Decimal;
      quantity: number;
      subtotal: Prisma.Decimal;
    }> = [];
    let total = new Prisma.Decimal(0);

    for (const product of products) {
      const quantity = uniqueItems.get(product.id)!;
      if (product.stock < quantity) {
        throw new AppError(409, 'INSUFFICIENT_STOCK', `Insufficient stock for ${product.nameEn}`);
      }
      const unitPrice = new Prisma.Decimal(product.price);
      const subtotal = unitPrice.mul(quantity);
      total = total.add(subtotal);
      orderItems.push({
        productId: product.id,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        image: product.images[0] ?? null,
        unitPrice,
        quantity,
        subtotal,
      });
    }

    const shippingAddress = {
      ...body.shippingAddress,
      fullName: sanitizePlainText(body.shippingAddress.fullName),
      phone: sanitizePlainText(body.shippingAddress.phone),
      city: sanitizePlainText(body.shippingAddress.city),
      area: sanitizePlainText(body.shippingAddress.area),
      street: sanitizePlainText(body.shippingAddress.street),
      ...(body.shippingAddress.building
        ? { building: sanitizePlainText(body.shippingAddress.building) }
        : {}),
      ...(body.shippingAddress.notes
        ? { notes: sanitizePlainText(body.shippingAddress.notes) }
        : {}),
    };

    const order = await prisma.$transaction(async (tx) => {
      for (const item of orderItems) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count !== 1) {
          throw new AppError(409, 'INSUFFICIENT_STOCK', 'Product stock changed during checkout');
        }
      }

      const created = await tx.order.create({
        data: {
          orderNumber: `DRN-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          userId: req.user!.id,
          paymentMethod: body.paymentMethod,
          paymentStatus: body.paymentMethod === 'COD' ? 'PENDING' : 'PAID',
          providerReference:
            body.paymentMethod === 'ELECTRONIC'
              ? `SIM-${Date.now()}-${Math.floor(Math.random() * 100000)}`
              : null,
          total,
          shippingAddress,
          notes: body.notes ? sanitizePlainText(body.notes) : null,
          items: { create: orderItems },
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({
        where: { cart: { userId: req.user!.id } },
      });

      await tx.notification.create({
        data: {
          userId: req.user!.id,
          type: 'ORDER',
          titleAr: 'تم استلام طلبك',
          titleEn: 'Your order was received',
          messageAr: `رقم الطلب ${created.orderNumber}`,
          messageEn: `Order number ${created.orderNumber}`,
        },
      });

      return created;
    });

    sendCreated(res, order);
  }),
);

orderRouter.get(
  '/mine',
  validate({ query: orderQuerySchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; limit: number; status?: string };
    const where: Prisma.OrderWhereInput = {
      userId: req.user!.id,
      ...(query.status ? { status: query.status as Prisma.EnumOrderStatusFilter['equals'] } : {}),
    };
    const [orders, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.order.count({ where }),
    ]);
    sendSuccess(res, orders, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

orderRouter.get(
  '/mine/:id',
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({
      where: { id: getRequiredPathParam(req.params.id, 'order id'), userId: req.user!.id },
      include: { items: true },
    });
    if (!order) {
      throw new AppError(404, 'ORDER_NOT_FOUND', 'Order was not found');
    }
    sendSuccess(res, order);
  }),
);

orderRouter.get(
  '/',
  requireRoles('ADMIN', 'MODERATOR'),
  validate({ query: orderQuerySchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as {
      page: number;
      limit: number;
      status?: string;
      search?: string;
    };
    const where: Prisma.OrderWhereInput = {
      ...(query.status ? { status: query.status as Prisma.EnumOrderStatusFilter['equals'] } : {}),
      ...(query.search
        ? {
            OR: [
              { orderNumber: { contains: query.search, mode: 'insensitive' } },
              { user: { email: { contains: query.search, mode: 'insensitive' } } },
              { user: { name: { contains: query.search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };
    const [orders, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        include: { items: true, user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.order.count({ where }),
    ]);
    sendSuccess(res, orders, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

orderRouter.patch(
  '/:id/status',
  requireRoles('ADMIN', 'MODERATOR'),
  validate({ params: idParamSchema, body: orderStatusUpdateSchema }),
  asyncHandler(async (req, res) => {
    const { status, paymentStatus } = req.body as {
      status: Prisma.EnumOrderStatusFilter['equals'];
      paymentStatus?: Prisma.EnumPaymentStatusFilter['equals'];
    };
    const order = await prisma.order.update({
      where: { id: getRequiredPathParam(req.params.id, 'order id') },
      data: { status, ...(paymentStatus ? { paymentStatus } : {}) },
      include: { items: true, user: { select: { id: true, name: true, email: true } } },
    });

    await prisma.notification.create({
      data: {
        userId: order.userId,
        type: 'ORDER',
        titleAr: 'تحديث حالة الطلب',
        titleEn: 'Order status updated',
        messageAr: `أصبحت حالة الطلب ${order.orderNumber}: ${order.status}`,
        messageEn: `Order ${order.orderNumber} is now ${order.status}`,
      },
    });

    sendSuccess(res, order);
  }),
);
