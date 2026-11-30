import { z } from 'zod';

export const cartItemSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  quantity: z.coerce.number().int().min(1).max(100),
});
