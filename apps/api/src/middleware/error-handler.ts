import type { ErrorRequestHandler, RequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error';
import { config } from '../config';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} was not found`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(422).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: error.flatten(),
      },
    });
    return;
  }

  const requestParsingError = error as {
    type?: string;
    status?: number;
    body?: unknown;
  };
  if (
    requestParsingError.type === 'entity.parse.failed' ||
    (error instanceof SyntaxError &&
      requestParsingError.status === 400 &&
      requestParsingError.body !== undefined)
  ) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Request body contains invalid JSON' },
    });
    return;
  }

  if (error instanceof MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size'
        : error.message;
    res.status(422).json({
      success: false,
      error: { code: error.code, message },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_VALUE', message: 'A record with this value already exists' },
      });
      return;
    }
    if (error.code === 'P2025') {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'The requested record was not found' },
      });
      return;
    }
    if (error.code === 'P2003') {
      res.status(409).json({
        success: false,
        error: { code: 'RELATION_CONFLICT', message: 'The record is still referenced by other data' },
      });
      return;
    }
  }

  console.error(error);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      ...(config.isProduction ? {} : { detail: error instanceof Error ? error.message : String(error) }),
    },
  });
};
