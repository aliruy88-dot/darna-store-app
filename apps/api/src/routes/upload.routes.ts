import { Router } from 'express';
import path from 'node:path';
import { prisma } from '../lib/prisma';
import { sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth } from '../middleware/auth';
import { uploadImage, validateAndNormalizeImage } from '../middleware/upload';
import { AppError } from '../errors/app-error';

export const uploadRouter = Router();

uploadRouter.post(
  '/images',
  requireAuth,
  uploadImage.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError(422, 'IMAGE_REQUIRED', 'An image file is required');
    }
    const image = await validateAndNormalizeImage(req.file);
    sendSuccess(res, {
      ...image,
      url: `/uploads/${path.basename(image.filename)}`,
    });
  }),
);
