import { z } from 'zod';
import { imageUrlSchema } from './common';

const bilingualText = (max: number) => z.string().trim().min(1).max(max);

export const postCreateSchema = z.object({
  titleAr: bilingualText(200),
  titleEn: bilingualText(200),
  contentAr: z.string().trim().min(10).max(10_000),
  contentEn: z.string().trim().min(10).max(10_000),
  images: z.array(imageUrlSchema).max(6).default([]),
});

export const postModerationSchema = z
  .object({
    status: z.enum(['APPROVED', 'REJECTED', 'PENDING']),
    rejectionReason: z.string().trim().max(1000).optional().nullable(),
  })
  .superRefine((value, context) => {
    if (value.status === 'REJECTED' && !value.rejectionReason) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rejectionReason'],
        message: 'A rejection reason is required when rejecting a post',
      });
    }
  });

export const notificationCreateSchema = z.object({
  userId: z.string().trim().min(1).max(64).optional(),
  type: z.enum(['SYSTEM', 'ORDER', 'COMMUNITY']).default('SYSTEM'),
  titleAr: bilingualText(200),
  titleEn: bilingualText(200),
  messageAr: z.string().trim().min(1).max(3000),
  messageEn: z.string().trim().min(1).max(3000),
});
