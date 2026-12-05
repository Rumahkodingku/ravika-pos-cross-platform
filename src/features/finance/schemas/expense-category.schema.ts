import { z } from 'zod';

export const expenseCategoryCommandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nama kategori wajib diisi.')
    .max(50, 'Nama maksimal 50 karakter.'),
});

export type ExpenseCategoryCommand = z.infer<typeof expenseCategoryCommandSchema>;
