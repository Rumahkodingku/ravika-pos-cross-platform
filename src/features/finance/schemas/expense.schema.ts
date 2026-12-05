import { z } from 'zod';

import type { Clock } from '@/core/domain/clock';
import { isValidBusinessDate, nowBusinessDate } from '@/core/domain/date';

export function expenseCommandSchemaFor(clock: Clock) {
  return z.object({
    businessDate: z
      .string()
      .refine(isValidBusinessDate, 'Tanggal tidak valid.')
      .refine((value) => value <= nowBusinessDate(clock), 'Tanggal tidak boleh di masa depan.'),
    categoryId: z.string().min(1, 'Kategori wajib dipilih.'),
    amount: z.number().int('Nominal harus bilangan bulat.').positive('Nominal harus lebih dari 0.'),
    paymentMethod: z.enum(['cash', 'non_cash']),
    note: z
      .string()
      .trim()
      .max(200, 'Catatan maksimal 200 karakter.')
      .nullable()
      .optional()
      .transform((value) => (value ? value : null)),
  });
}

// Schema tanpa clock untuk validasi bentuk awal; batas masa depan dicek service.
export const expenseCommandSchema = z.object({
  businessDate: z.string().refine(isValidBusinessDate, 'Tanggal tidak valid.'),
  categoryId: z.string().min(1, 'Kategori wajib dipilih.'),
  amount: z.number().int('Nominal harus bilangan bulat.').positive('Nominal harus lebih dari 0.'),
  paymentMethod: z.enum(['cash', 'non_cash']),
  note: z
    .string()
    .trim()
    .max(200, 'Catatan maksimal 200 karakter.')
    .nullable()
    .optional()
    .transform((value) => (value ? value : null)),
});

export type ExpenseCommand = z.infer<typeof expenseCommandSchema>;
