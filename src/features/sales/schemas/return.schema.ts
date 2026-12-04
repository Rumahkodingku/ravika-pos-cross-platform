import { z } from 'zod';

export const returnCommandSchema = z.object({
  transactionId: z.string().min(1),
  items: z.array(
    z.object({
      transactionItemId: z.string().min(1),
      qtyMilli: z.number().int().positive(),
    }),
  ),
  reason: z.string().trim().max(200).nullable(),
});

export type ReturnCommand = z.infer<typeof returnCommandSchema>;
