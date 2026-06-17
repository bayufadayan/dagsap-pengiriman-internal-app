import { ROLE } from '#constants/enums.constants';
import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email atau ID Pegawai wajib diisi'),
  password: z.string({ error: 'Password wajib diisi' }).min(1, 'Password tidak boleh kosong'),
});

export const registerSchema = z.object({
  employee_id: z.string({ error: 'ID pegawai wajib diisi' }),
  name: z
    .string({ error: 'Nama lengkap wajib diisi' })
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter'),
  email: z.email({ error: 'Email wajib diisi dengan format yang valid' }).optional(),
  password: z.string({ error: 'Password wajib diisi' }).min(6, 'Password minimal 6 karakter'),
  role: z.enum([ROLE.USER, ROLE.DRIVER, ROLE.PIC, ROLE.SUPER_ADMIN]).default(ROLE.USER),
  phone: z.string().max(30, 'Nomor telepon maksimal 30 karakter').optional(),
  position: z.string().optional(),
  default_location_id: z.string().optional(),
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
  token: z
    .string({ error: 'Token reset password wajib disertakan' })
    .min(1, 'Token tidak boleh kosong'),
  newPassword: z
    .string({ error: 'Password baru wajib diisi' })
    .min(6, 'Password baru minimal 6 karakter'),
});
