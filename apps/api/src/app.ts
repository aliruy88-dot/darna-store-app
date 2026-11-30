import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { config } from './config';
import { authRouter } from './routes/auth.routes';
import { adminRouter } from './routes/admin.routes';
import { cartRouter } from './routes/cart.routes';
import { communityRouter } from './routes/community.routes';
import { conversationRouter } from './routes/conversation.routes';
import { notificationRouter, adminNotificationRouter } from './routes/notification.routes';
import { orderRouter } from './routes/order.routes';
import { profileRouter } from './routes/profile.routes';
import { publicRouter } from './routes/public.routes';
import { uploadRouter } from './routes/upload.routes';
import { errorHandler, notFoundHandler } from './middleware/error-handler';

const localOriginPattern =
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(?::\d{1,5})?$/;

export function createApp(): express.Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use((req, res, next) => {
    const selfOrigin = `${req.protocol}://${req.get('host') ?? ''}`;
    cors({
      origin(origin, callback) {
        const allowed =
          !origin ||
          origin === selfOrigin ||
          config.webOrigins.includes(origin) ||
          (!config.isProduction && localOriginPattern.test(origin));
        if (allowed) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin is not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })(req, res, next);
  });
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: config.rateLimitMax,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: {
        success: false,
        error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later' },
      },
    }),
  );

  app.use(
    '/uploads',
    express.static(path.resolve(config.uploadDir), {
      fallthrough: false,
      immutable: true,
      maxAge: '7d',
      index: false,
    }),
  );

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        service: 'darna-store-api',
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/me', profileRouter);
  app.use('/api/cart', cartRouter);
  app.use('/api/orders', orderRouter);
  app.use('/api/community', communityRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/admin/notifications', adminNotificationRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/uploads', uploadRouter);
  app.use('/api/conversations', conversationRouter);
  app.use('/api', publicRouter);

  if (fs.existsSync(config.webDist)) {
    app.use(express.static(config.webDist, { index: false, maxAge: '1h' }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        next();
        return;
      }
      res.sendFile(path.join(config.webDist, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
