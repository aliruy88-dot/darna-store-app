import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const productQuerySchema = paginationSchema.extend({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  featured: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
  sort: z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc']).default('newest'),
});

export const orderQuerySchema = paginationSchema.extend({
  status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']).optional(),
  search: z.string().trim().max(100).optional(),
});

export const postQuerySchema = paginationSchema.extend({
  search: z.string().trim().max(100).optional(),
  userId: z.string().trim().max(64).optional(),
});

export const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => value.startsWith('/uploads/') || /^https:\/\//i.test(value), {
    message: 'Image URL must use HTTPS or a local /uploads/ path',
  });
