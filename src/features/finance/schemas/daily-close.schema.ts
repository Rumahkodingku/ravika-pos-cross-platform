import { z } from 'zod';

import { isValidBusinessDate } from '@/core/domain/date';

export const dailyCloseCommandSchema = z.object({
  businessDate: z.string().refine(isValidBusinessDate, 'Tanggal tidak valid.'),
  openingCash: z.number().int('Kas awal harus bilangan bulat.').min(0, 'Kas awal tidak boleh negatif.'),
  actualCash: z.number().int('Kas fisik harus bilangan bulat.').min(0, 'Kas fisik tidak boleh negatif.'),
  note: z
    .string()
    .trim()
    .max(200, 'Catatan maksimal 200 karakter.')
    .nullable()
    .optional()
    .transform((value) => (value ? value : null)),
});

export type DailyCloseCommand = z.infer<typeof dailyCloseCommandSchema>;
