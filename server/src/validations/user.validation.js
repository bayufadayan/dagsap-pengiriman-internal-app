import { z } from 'zod/v4';

export const updateProfileSchema = z.object({
  fullname: z
    .string()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter')
    .optional(),
  phone: z.string().min(10, 'Nomor HP tidak valid').optional(),
});
