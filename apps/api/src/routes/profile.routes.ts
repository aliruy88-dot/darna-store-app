import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { sendSuccess } from '../lib/response';
import { asyncHandler } from '../lib/async-handler';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { profileUpdateSchema } from '../schemas/auth';
import { sanitizePlainText } from '../lib/sanitize';

export const profileRouter = Router();

profileRouter.patch(
  '/profile',
  requireAuth,
  validate({ body: profileUpdateSchema }),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      phone?: string | null;
      city?: string | null;
      address?: string | null;
      avatarUrl?: string | null;
    };

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(body.phone !== undefined ? { phone: body.phone ? sanitizePlainText(body.phone) : null } : {}),
        ...(body.city !== undefined ? { city: body.city ? sanitizePlainText(body.city) : null } : {}),
        ...(body.address !== undefined
          ? { address: body.address ? sanitizePlainText(body.address) : null }
          : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        city: true,
        address: true,
        avatarUrl: true,
        role: true,
        updatedAt: true,
      },
    });
    sendSuccess(res, user);
  }),
);
