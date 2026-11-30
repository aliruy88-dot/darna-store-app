import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import multer from 'multer';
import sharp from 'sharp';
import { config } from '../config';
import { AppError } from '../errors/app-error';

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const expectedFormatByMime: Record<string, string> = {
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const allowedExtensionsByMime: Record<string, Set<string>> = {
  'image/jpeg': new Set(['.jpg', '.jpeg']),
  'image/png': new Set(['.png']),
  'image/webp': new Set(['.webp']),
};

fs.mkdirSync(config.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, config.uploadDir),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

export const uploadImage = multer({
  storage,
  limits: {
    fileSize: config.maxUploadBytes,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (
      !allowedMimeTypes.has(file.mimetype) ||
      !allowedExtensions.has(extension) ||
      !allowedExtensionsByMime[file.mimetype]?.has(extension)
    ) {
      callback(
        new AppError(
          422,
          'INVALID_IMAGE',
          'The file extension must match its declared JPEG, PNG, or WebP type',
        ),
      );
      return;
    }
    callback(null, true);
  },
});

export async function validateAndNormalizeImage(file: Express.Multer.File): Promise<{
  filename: string;
  originalname: string;
  mimetype: string;
  size: number;
  width: number;
  height: number;
}> {
  let metadata: sharp.Metadata;

  try {
    metadata = await sharp(file.path, { limitInputPixels: config.maxImagePixels }).metadata();
  } catch {
    await fs.promises.unlink(file.path).catch(() => undefined);
    throw new AppError(422, 'INVALID_IMAGE', 'The uploaded file is not a valid image');
  }

  const validFormat = metadata.format === 'jpeg' || metadata.format === 'png' || metadata.format === 'webp';
  const extension = path.extname(file.originalname).toLowerCase();
  const extensionMatchesMime = allowedExtensionsByMime[file.mimetype]?.has(extension) ?? false;
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;

  if (
    !validFormat ||
    metadata.format !== expectedFormatByMime[file.mimetype] ||
    !extensionMatchesMime ||
    width < 1 ||
    height < 1 ||
    width > config.maxImageDimension ||
    height > config.maxImageDimension
  ) {
    await fs.promises.unlink(file.path).catch(() => undefined);
    throw new AppError(
      422,
      'INVALID_IMAGE_CONTENT',
      `The image content and extension must match the declared ${file.mimetype} type, and dimensions must be no larger than ${config.maxImageDimension}px per side`,
    );
  }

  return {
    filename: file.filename,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    width,
    height,
  };
}
