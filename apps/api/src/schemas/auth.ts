import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

export const profileUpdateSchema = z
  .object({
    phone: z.string().trim().min(5).max(30).optional().nullable(),
    city: z.string().trim().min(2).max(100).optional().nullable(),
    address: z.string().trim().min(5).max(1000).optional().nullable(),
    avatarUrl: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine((value) => value.startsWith('/uploads/') || /^https:\/\//i.test(value), {
        message: 'Avatar URL must use HTTPS or a local /uploads/ path',
      })
      .optional()
      .nullable(),
  })
  .refine((value) => Object.keys(value).length > 0, 'At least one field is required');
