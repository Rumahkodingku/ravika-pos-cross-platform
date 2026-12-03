import { z } from 'zod';

const digits = (message: string) => z.string().regex(/^\d+$/, message);
const optionalDigits = z.string().refine((value) => value === '' || /^\d+$/.test(value), {
  message: 'Isi dengan angka.',
});

export const productFormSchema = z.object({
  name: z.string().trim().min(1, 'Nama produk wajib diisi.').max(100, 'Nama maksimal 100 karakter.'),
  sku: z.string().trim().max(50, 'SKU maksimal 50 karakter.'),
  categoryId: z.string(),
  sellPrice: digits('Harga jual wajib diisi angka.'),
  costPrice: digits('Harga modal wajib diisi angka.'),
  unit: z.string().trim().min(1, 'Satuan wajib diisi.').max(20, 'Satuan maksimal 20 karakter.'),
  trackStock: z.boolean(),
  stockInitial: optionalDigits,
  minStock: optionalDigits,
  isFavorite: z.boolean(),
  isActive: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
