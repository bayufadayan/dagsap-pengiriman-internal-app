import z from 'zod';

import { ROLE } from '#shared/constants/enum.constants';
import { booleanQuerySchema } from '#shared/utils/validation-helper';

// BASE CRUD

export const getUsersQuerySchema = z.object({
  q: z.string().trim().max(100).default(''),

  employee_id: z.string().trim().max(50).optional(),
  name: z.string().trim().max(150).optional(),
  email: z.string().trim().max(150).optional(),
  role: z.enum(Object.values(ROLE)).optional(),
  phone: z.string().trim().max(30).optional(),
  position: z.string().trim().max(100).optional(),
  default_location_id: z.string().trim().length(21).optional(),
  is_active: booleanQuerySchema.optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),

  sort_by: z
    .enum([
      'employee_id',
      'name',
      'email',
      'role',
      'phone',
      'position',
      'is_active',
      'created_at',
      'updated_at',
    ])
    .default('created_at'),

  sort_order: z
    .enum(['asc', 'desc', 'ASC', 'DESC'])
    .transform((value) => value.toUpperCase())
    .default('DESC'),
});

export const getUserByIdParamsSchema = z.object({
  id: z.string().trim().length(21, 'ID user tidak valid'),
});

export const createUserBodySchema = z.object({
  employee_id: z
    .string({ required_error: 'NIK Karyawan wajib diisi' })
    .trim()
    .min(1, 'NIK Karyawan tidak boleh kosong')
    .max(50, 'NIK Karyawan maksimal 50 karakter'),

  name: z
    .string({ required_error: 'Nama lengkap wajib diisi' })
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter'),

  email: z
    .string()
    .trim()
    .email('Format email tidak valid')
    .nullable()
    .optional(),

  password: z
    .string({ required_error: 'Password wajib diisi' })
    .min(6, 'Password minimal 6 karakter'),

  role: z.enum(Object.values(ROLE)).default(ROLE.USER),

  phone: z.string().trim().max(30).nullable().optional(),

  position: z.string().trim().max(100).nullable().optional(),

  default_location_id: z
    .string()
    .trim()
    .length(21, 'ID lokasi tidak valid')
    .nullable()
    .optional(),
});

export const updateUserBodySchema = z
  .object({
    employee_id: z.string().trim().min(1).max(50).optional(),

    name: z.string().trim().min(3).max(150).optional(),

    email: z
      .string()
      .trim()
      .email('Format email tidak valid')
      .nullable()
      .optional(),

    role: z.enum(Object.values(ROLE)).optional(),

    phone: z.string().trim().max(30).nullable().optional(),

    position: z.string().trim().max(100).nullable().optional(),

    default_location_id: z
      .string()
      .trim()
      .length(21, 'ID lokasi tidak valid')
      .nullable()
      .optional(),

    is_active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Minimal satu field harus diubah',
  });

// ANOTHER
export const updateMyNavigationModeBodySchema = z
  .object({
    navigation_mode: z.enum(['menu_v2609', 'menu_v2610']),
  })
  .strict();
