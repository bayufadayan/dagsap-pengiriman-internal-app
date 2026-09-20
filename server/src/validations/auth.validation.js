import { z } from 'zod';

import { ROLE } from '#constants/enums.constants';

// --- LOGIN ---
export const loginSchema = z.object({
  identifier: z
    .string({ required_error: 'Email atau ID Pegawai wajib diisi' })
    .min(1, 'Email atau ID Pegawai tidak boleh kosong'),

  password: z
    .string({ required_error: 'Password wajib diisi' })
    .min(1, 'Password tidak boleh kosong'),
});

// --- REGISTER ---
export const registerSchema = z.object({
  employee_id: z
    .string({ required_error: 'ID pegawai wajib diisi' }),

  name: z
    .string({ required_error: 'Nama lengkap wajib diisi' })
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter'),

  email: z
    .string({ required_error: 'Email wajib diisi' })
    .email('Format email tidak valid')
    .optional(),

  password: z
    .string({ required_error: 'Password wajib diisi' })
    .min(6, 'Password minimal 6 karakter'),

  role: z
    .enum([ROLE.USER, ROLE.DRIVER, ROLE.PIC, ROLE.SUPER_ADMIN])
    .default(ROLE.USER),

  phone: z
    .string()
    .max(30, 'Nomor telepon maksimal 30 karakter')
    .optional(),

  position: z.string().optional(),

  default_location_id: z.string().optional(),
});

// --- CHANGE PASSWORD ---
export const changePasswordSchema = z.object({
  oldPassword: z
    .string({ required_error: 'Password lama wajib diisi' })
    .min(1, 'Password lama tidak boleh kosong'),

  newPassword: z
    .string({ required_error: 'Password baru wajib diisi' })
    .min(6, 'Password baru minimal 6 karakter'),
});

// --- FORGOT PASSWORD ---
export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email wajib diisi' })
    .email('Format email tidak valid'),
});

// --- RESET PASSWORD ---
export const resetPasswordSchema = z.object({
  token: z
    .string({ required_error: 'Token reset password wajib disertakan' })
    .min(1, 'Token tidak boleh kosong'),

  newPassword: z
    .string({ required_error: 'Password baru wajib diisi' })
    .min(6, 'Password baru minimal 6 karakter'),
});