import z from 'zod';
import { ROLE } from '#shared/constants/enum.constants';

export const loginSchema = z.object({
  identifier: z
    .string({ required_error: 'Email atau NIK Karyawan wajib diisi' })
    .min(1, 'Email atau NIK Karyawan tidak boleh kosong'),
  password: z
    .string({ required_error: 'Password wajib diisi' })
    .min(1, 'Password tidak boleh kosong'),
});

export const registerSchema = z.object({
  employee_id: z.string({ required_error: 'NIK Karyawan wajib diisi' }),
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
  phone: z.string().max(30, 'Nomor telepon maksimal 30 karakter').optional(),
  position: z.string().optional(),
  default_location_id: z.string().optional(),
});

export const switchRoleSchema = z.object({
  role: z
    .string({ required_error: 'Role wajib diisi' })
    .trim()
    .min(1, 'Role tidak boleh kosong'),
});

export const changePasswordSchema = z.object({
  old_password: z
    .string({ required_error: 'Password lama wajib diisi' })
    .min(1, 'Password lama tidak boleh kosong'),
  new_password: z
    .string({ required_error: 'Password baru wajib diisi' })
    .min(6, 'Password baru minimal 6 karakter'),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email wajib diisi' })
    .min(1, 'Email tidak boleh kosong')
    .email('Format email tidak valid'),
});

export const resetPasswordSchema = z.object({
  token: z
    .string({ required_error: 'Token reset password wajib disertakan' })
    .min(1, 'Token tidak boleh kosong'),
  new_password: z
    .string({ required_error: 'Password baru wajib diisi' })
    .min(6, 'Password baru minimal 6 karakter'),
});
