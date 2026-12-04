import { z } from 'zod';

export const checkoutCommandSchema = z.object({
  lines: z.array(
    z.object({
      productId: z.string().min(1),
      name: z.string().trim().min(1).max(100),
      sku: z.string().trim().max(50).nullable(),
      unit: z.string().trim().min(1).max(20),
      unitPrice: z.number().int().min(0),
      qtyMilli: z.number().int().positive(),
      trackStock: z.boolean(),
      stockAtAddMilli: z.number().int(),
    }),
  ),
  discount: z
    .object({
      type: z.enum(['nominal', 'percent']),
      value: z.number().int().min(0),
    })
    .nullable(),
  payment: z.object({
    method: z.enum(['cash', 'qris', 'transfer']),
    cashReceived: z.number().int().min(0).nullable(),
  }),
});

export type CheckoutCommand = z.infer<typeof checkoutCommandSchema>;
