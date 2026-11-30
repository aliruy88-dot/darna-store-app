import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

function resolveApiRoot(): string {
  const candidates = [
    path.resolve(__dirname, '..'),
    path.resolve(__dirname, '../..'),
    path.resolve(process.cwd(), 'apps/api'),
    process.cwd(),
  ];

  return (
    candidates.find(
      (candidate) =>
        path.basename(candidate) === 'api' && fs.existsSync(path.join(candidate, 'package.json')),
    ) ?? process.cwd()
  );
}

const apiRoot = resolveApiRoot();

dotenv.config({ path: path.join(apiRoot, '.env') });
dotenv.config({ path: path.resolve(apiRoot, '../../.env') });

const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET ?? 'development-only-secret-change-before-production';

if (isProduction && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must contain at least 32 characters in production');
}

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  isProduction,
  port: Number(process.env.PORT ?? 4000),
  databaseUrl:
    process.env.DATABASE_URL ??
    'postgresql://darna:darna_password@localhost:5432/darna_store?schema=public',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  webOrigins: (process.env.WEB_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  uploadDir: path.resolve(apiRoot, process.env.UPLOAD_DIR ?? 'public/uploads'),
  webDist: path.resolve(apiRoot, '../web/dist'),
  maxUploadBytes: 5 * 1024 * 1024,
  maxImageDimension: 10_000,
  maxImagePixels: 40_000_000,
  bcryptRounds: 12,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX ?? 300),
} as const;

export type AppConfig = typeof config;
