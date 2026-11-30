import { Router } from 'express';
import type { Prisma, Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { sendCreated, sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth, requireRoles } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  categoryCreateSchema,
  categoryUpdateSchema,
  productCreateSchema,
  productUpdateSchema,
} from '../schemas/catalog';
import { idParamSchema, paginationSchema } from '../schemas/common';
import { sanitizePlainText } from '../lib/sanitize';
import { AppError } from '../errors/app-error';
import { getRequiredPathParam } from '../lib/request';

export const adminRouter = Router();

const roleUpdateSchema = z.object({
  role: z.enum(['CUSTOMER', 'ADMIN', 'MODERATOR']),
});

adminRouter.use(requireAuth, requireRoles('ADMIN', 'MODERATOR'));

adminRouter.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const startOfMonth = new Date();
    startOfMonth.setUTCDate(1);
    startOfMonth.setUTCHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalProducts,
      lowStockProducts,
      totalOrders,
      pendingOrders,
      pendingPosts,
      approvedPosts,
      monthRevenue,
    ] = await prisma.$transaction([
      prisma.user.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true, stock: { lte: 5 } } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.communityPost.count({ where: { status: 'PENDING' } }),
      prisma.communityPost.count({ where: { status: 'APPROVED' } }),
      prisma.order.aggregate({
        where: {
          createdAt: { gte: startOfMonth },
          paymentStatus: 'PAID',
          status: { not: 'CANCELLED' },
        },
        _sum: { total: true },
      }),
    ]);

    sendSuccess(res, {
      totalUsers,
      totalProducts,
      lowStockProducts,
      totalOrders,
      pendingOrders,
      pendingPosts,
      approvedPosts,
      monthRevenue: monthRevenue._sum.total ?? 0,
    });
  }),
);

adminRouter.get(
  '/categories',
  validate({ query: paginationSchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; limit: number };
    const [categories, total] = await prisma.$transaction([
      prisma.category.findMany({
        include: { _count: { select: { products: true } } },
        orderBy: { nameEn: 'asc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.category.count(),
    ]);
    sendSuccess(res, categories, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

adminRouter.post(
  '/categories',
  validate({ body: categoryCreateSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      slug: string;
      nameAr: string;
      nameEn: string;
      descriptionAr?: string | null;
      descriptionEn?: string | null;
      image?: string | null;
      isActive: boolean;
    };
    const category = await prisma.category.create({
      data: {
        slug: body.slug,
        nameAr: sanitizePlainText(body.nameAr),
        nameEn: sanitizePlainText(body.nameEn),
        descriptionAr: body.descriptionAr ? sanitizePlainText(body.descriptionAr) : null,
        descriptionEn: body.descriptionEn ? sanitizePlainText(body.descriptionEn) : null,
        image: body.image ?? null,
        isActive: body.isActive,
      },
    });
    sendCreated(res, category);
  }),
);

adminRouter.patch(
  '/categories/:id',
  validate({ params: idParamSchema, body: categoryUpdateSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as Partial<{
      slug: string;
      nameAr: string;
      nameEn: string;
      descriptionAr: string | null;
      descriptionEn: string | null;
      image: string | null;
      isActive: boolean;
    }>;
    const category = await prisma.category.update({
      where: { id: getRequiredPathParam(req.params.id, 'category id') },
      data: {
        ...(body.slug !== undefined ? { slug: body.slug } : {}),
        ...(body.nameAr !== undefined ? { nameAr: sanitizePlainText(body.nameAr) } : {}),
        ...(body.nameEn !== undefined ? { nameEn: sanitizePlainText(body.nameEn) } : {}),
        ...(body.descriptionAr !== undefined
          ? { descriptionAr: body.descriptionAr ? sanitizePlainText(body.descriptionAr) : null }
          : {}),
        ...(body.descriptionEn !== undefined
          ? { descriptionEn: body.descriptionEn ? sanitizePlainText(body.descriptionEn) : null }
          : {}),
        ...(body.image !== undefined ? { image: body.image } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      },
    });
    sendSuccess(res, category);
  }),
);

adminRouter.delete(
  '/categories/:id',
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.findUnique({
      where: { id: getRequiredPathParam(req.params.id, 'category id') },
      include: { _count: { select: { products: true } } },
    });
    if (!category) {
      throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Category was not found');
    }
    if (category._count.products > 0) {
      throw new AppError(409, 'CATEGORY_HAS_PRODUCTS', 'Move or delete category products first');
    }
    await prisma.category.delete({ where: { id: category.id } });
    sendSuccess(res, { deleted: true });
  }),
);

adminRouter.get(
  '/products',
  validate({ query: paginationSchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; limit: number };
    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        include: {
          category: true,
          seller: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.product.count(),
    ]);
    sendSuccess(res, products, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

adminRouter.post(
  '/products',
  validate({ body: productCreateSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      sku: string;
      nameAr: string;
      nameEn: string;
      descriptionAr?: string | null;
      descriptionEn?: string | null;
      price: number;
      compareAtPrice?: number | null;
      stock: number;
      images: string[];
      categoryId: string;
      sellerId?: string | null;
      isActive: boolean;
      isFeatured: boolean;
    };
    const category = await prisma.category.findUnique({ where: { id: body.categoryId } });
    if (!category) {
      throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Category was not found');
    }
    if (body.sellerId) {
      const seller = await prisma.user.findFirst({
        where: {
          id: body.sellerId,
          isActive: true,
          role: { in: ['ADMIN', 'MODERATOR'] },
        },
      });
      if (!seller) {
        throw new AppError(404, 'SELLER_NOT_FOUND', 'Seller must be an active admin or moderator');
      }
    }
    const product = await prisma.product.create({
      data: {
        sku: body.sku,
        nameAr: sanitizePlainText(body.nameAr),
        nameEn: sanitizePlainText(body.nameEn),
        descriptionAr: body.descriptionAr ? sanitizePlainText(body.descriptionAr) : null,
        descriptionEn: body.descriptionEn ? sanitizePlainText(body.descriptionEn) : null,
        price: body.price,
        compareAtPrice: body.compareAtPrice ?? null,
        stock: body.stock,
        images: body.images,
        categoryId: body.categoryId,
        sellerId: body.sellerId ?? null,
        isActive: body.isActive,
        isFeatured: body.isFeatured,
      },
      include: {
        category: true,
        seller: { select: { id: true, name: true, email: true } },
      },
    });
    sendCreated(res, product);
  }),
);

adminRouter.patch(
  '/products/:id',
  validate({ params: idParamSchema, body: productUpdateSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as Partial<{
      sku: string;
      nameAr: string;
      nameEn: string;
      descriptionAr: string | null;
      descriptionEn: string | null;
      price: number;
      compareAtPrice: number | null;
      stock: number;
      images: string[];
      categoryId: string;
      sellerId?: string | null;
      isActive: boolean;
      isFeatured: boolean;
    }>;
    if (body.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: body.categoryId } });
      if (!category) {
        throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Category was not found');
      }
    }
    if (body.sellerId) {
      const seller = await prisma.user.findFirst({
        where: {
          id: body.sellerId,
          isActive: true,
          role: { in: ['ADMIN', 'MODERATOR'] },
        },
      });
      if (!seller) {
        throw new AppError(404, 'SELLER_NOT_FOUND', 'Seller must be an active admin or moderator');
      }
    }
    const product = await prisma.product.update({
      where: { id: getRequiredPathParam(req.params.id, 'product id') },
      data: {
        ...(body.sku !== undefined ? { sku: body.sku } : {}),
        ...(body.nameAr !== undefined ? { nameAr: sanitizePlainText(body.nameAr) } : {}),
        ...(body.nameEn !== undefined ? { nameEn: sanitizePlainText(body.nameEn) } : {}),
        ...(body.descriptionAr !== undefined
          ? { descriptionAr: body.descriptionAr ? sanitizePlainText(body.descriptionAr) : null }
          : {}),
        ...(body.descriptionEn !== undefined
          ? { descriptionEn: body.descriptionEn ? sanitizePlainText(body.descriptionEn) : null }
          : {}),
        ...(body.price !== undefined ? { price: body.price } : {}),
        ...(body.compareAtPrice !== undefined ? { compareAtPrice: body.compareAtPrice } : {}),
        ...(body.stock !== undefined ? { stock: body.stock } : {}),
        ...(body.images !== undefined ? { images: body.images } : {}),
        ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
        ...(body.sellerId !== undefined ? { sellerId: body.sellerId } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.isFeatured !== undefined ? { isFeatured: body.isFeatured } : {}),
      },
      include: {
        category: true,
        seller: { select: { id: true, name: true, email: true } },
      },
    });
    sendSuccess(res, product);
  }),
);

adminRouter.delete(
  '/products/:id',
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: getRequiredPathParam(req.params.id, 'product id') },
    });
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
    }
    await prisma.product.delete({ where: { id: product.id } });
    sendSuccess(res, { deleted: true });
  }),
);

adminRouter.get(
  '/posts/pending',
  validate({ query: paginationSchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; limit: number };
    const [posts, total] = await prisma.$transaction([
      prisma.communityPost.findMany({
        where: { status: 'PENDING' },
        include: { images: true, user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'asc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.communityPost.count({ where: { status: 'PENDING' } }),
    ]);
    sendSuccess(res, posts, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

adminRouter.get(
  '/users',
  validate({ query: paginationSchema }),
  asyncHandler(async (req, res) => {
    const query = req.query as unknown as { page: number; limit: number };
    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          city: true,
          address: true,
          avatarUrl: true,
          role: true,
          isActive: true,
          isStoreSeller: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.user.count(),
    ]);
    sendSuccess(res, users, 200, {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  }),
);

adminRouter.patch(
  '/users/:id/role',
  validate({
    params: idParamSchema,
    body: roleUpdateSchema,
  }),
  asyncHandler(async (req, res) => {
    const { role } = req.body as { role: Role };
    const userId = getRequiredPathParam(req.params.id, 'user id');
    if (userId === req.user!.id && role !== req.user!.role) {
      throw new AppError(409, 'SELF_ROLE_CHANGE', 'You cannot change your own role');
    }
    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    sendSuccess(res, user);
  }),
);
