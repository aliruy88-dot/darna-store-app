import { z } from 'zod';
import { imageUrlSchema } from './common';

const bilingualText = (max: number) => z.string().trim().min(1).max(max);

export const categoryCreateSchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  nameAr: bilingualText(160),
  nameEn: bilingualText(160),
  descriptionAr: z.string().trim().max(2000).optional().nullable(),
  descriptionEn: z.string().trim().max(2000).optional().nullable(),
  image: imageUrlSchema.optional().nullable(),
  isActive: z.boolean().default(true),
});

export const categoryUpdateSchema = categoryCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field is required',
);

export const productCreateSchema = z.object({
  sku: z.string().trim().min(2).max(80),
  nameAr: bilingualText(200),
  nameEn: bilingualText(200),
  descriptionAr: z.string().trim().max(5000).optional().nullable(),
  descriptionEn: z.string().trim().max(5000).optional().nullable(),
  price: z.coerce.number().positive().max(10_000_000),
  compareAtPrice: z.coerce.number().positive().max(10_000_000).optional().nullable(),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  images: z.array(imageUrlSchema).max(10).default([]),
  categoryId: z.string().trim().min(1).max(64),
  sellerId: z.string().trim().min(1).max(64).optional().nullable(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const productUpdateSchema = productCreateSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field is required',
);
