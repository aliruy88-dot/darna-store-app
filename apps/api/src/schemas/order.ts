import { z } from 'zod';

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(64),
        quantity: z.coerce.number().int().min(1).max(100),
      }),
    )
    .max(50)
    .optional(),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(7).max(30),
    city: z.string().trim().min(2).max(100),
    area: z.string().trim().min(2).max(100),
    street: z.string().trim().min(2).max(200),
    building: z.string().trim().min(1).max(50).optional(),
    notes: z.string().trim().max(500).optional(),
  }),
  paymentMethod: z.enum(['COD', 'ELECTRONIC']),
  notes: z.string().trim().max(1000).optional(),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional(),
});
