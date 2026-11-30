import { z } from 'zod';

export const conversationCreateSchema = z.object({
  productId: z.string().trim().min(1).max(64),
});

export const messageCreateSchema = z
  .object({
    text: z.string().trim().min(1).max(5000).optional(),
    imageUrl: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine((value) => value.startsWith('/uploads/') || /^https:\/\//i.test(value), {
        message: 'Image URL must use HTTPS or a local /uploads/ path',
      })
      .optional(),
  })
  .refine((value) => Boolean(value.text || value.imageUrl), {
    message: 'A message must contain text or an image URL',
  });
