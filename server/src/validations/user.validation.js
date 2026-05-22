import { z } from 'zod/v4';

export const updateProfileSchema = z.object({
  fullname: z
    .string()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter')
    .optional(),
  phone: z.string().min(10, 'Nomor HP tidak valid').optional(),
});

export const updateUserByAdminSchema = z.object({
  fullname: z.string().min(3, 'Nama minimal 3 karakter').optional(),
  phone: z.string().min(10, 'Nomor HP tidak valid').optional(),
  role: z
    .enum(['ADMIN', 'DRIVER', 'USER'], { error: 'Role hanya boleh ADMIN, DRIVER, atau USER' })
    .optional(),
});
