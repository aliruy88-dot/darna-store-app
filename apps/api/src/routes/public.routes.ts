import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { validate } from '../middleware/validate';
import { idParamSchema, productQuerySchema } from '../schemas/common';
import { AppError } from '../errors/app-error';
import { getOptionalQueryString, getRequiredPathParam } from '../lib/request';

export const publicRouter = Router();

publicRouter.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    });
    sendSuccess(res, categories);
  }),
);

publicRouter.get(
  '/products',
  validate({ query: productQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, minPrice, maxPrice, featured, sort } = req.query as unknown as {
      page: number;
      limit: number;
      minPrice?: number;
      maxPrice?: number;
      featured?: boolean;
      sort: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'name_asc';
    };

    const search = getOptionalQueryString(req.query.search);
    const category = getOptionalQueryString(req.query.category);
    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(search
        ? {
            OR: [
              { nameAr: { contains: search, mode: 'insensitive' } },
              { nameEn: { contains: search, mode: 'insensitive' } },
              { descriptionAr: { contains: search, mode: 'insensitive' } },
              { descriptionEn: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(category
        ? { category: { OR: [{ id: category }, { slug: category }], isActive: true } }
        : {}),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            price: {
              ...(minPrice !== undefined ? { gte: minPrice } : {}),
              ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
            },
          }
        : {}),
      ...(featured !== undefined ? { isFeatured: featured } : {}),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === 'price_asc'
        ? { price: 'asc' }
        : sort === 'price_desc'
          ? { price: 'desc' }
          : sort === 'name_asc'
            ? { nameEn: 'asc' }
            : sort === 'oldest'
              ? { createdAt: 'asc' }
              : { createdAt: 'desc' };

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          seller: { select: { id: true, name: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    sendSuccess(res, products, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  }),
);

publicRouter.get(
  '/products/:id',
  validate({ params: idParamSchema }),
  asyncHandler(async (req, res) => {
    const productId = getRequiredPathParam(req.params.id, 'product id');
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: productId }, { sku: productId }],
        isActive: true,
      },
      include: {
        category: true,
        seller: { select: { id: true, name: true } },
      },
    });
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
    }
    sendSuccess(res, product);
  }),
);
