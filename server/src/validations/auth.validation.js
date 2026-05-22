import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email({ error: 'Email wajib diisi dengan format yang valid' }),
  password: z.string({ error: 'Password wajib diisi' }).min(1, 'Password tidak boleh kosong'),
});

export const registerSchema = z.object({
  fullname: z
    .string({ error: 'Nama lengkap wajib diisi' })
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter'),
  email: z.email({ error: 'Email wajib diisi dengan format yang valid' }),
  password: z.string({ error: 'Password wajib diisi' }).min(6, 'Password minimal 6 karakter'),
  phone: z
    .string({ error: 'Nomor telepon wajib diisi' })
    .min(10, 'Nomor telepon minimal 10 digit')
    .max(20, 'Nomor telepon maksimal 20 digit'),
  role: z.enum(['USER', 'DRIVER', 'ADMIN']).optional(),
});

export const changePasswordSchema = z.object({
  oldPassword: z
    .string({ error: 'Password lama wajib diisi' })
    .min(1, 'Password lama tidak boleh kosong'),
  newPassword: z
    .string({ error: 'Password baru wajib diisi' })
    .min(6, 'Password baru minimal 6 karakter'),
});

export const forgotPasswordSchema = z.object({
  email: z.email({ error: 'Email wajib diisi dengan format yang valid' }),
});

export const resetPasswordSchema = z.object({
  token: z.string({ error: 'Token reset password wajib disertakan' }).min(1, 'Token tidak boleh kosong'),
  newPassword: z
    .string({ error: 'Password baru wajib diisi' })
    .min(6, 'Password baru minimal 6 karakter'),
});
