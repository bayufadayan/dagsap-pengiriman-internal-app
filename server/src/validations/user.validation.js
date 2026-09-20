import { z } from 'zod/v4';

import { ROLE } from '#constants/enums.constants';

const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return value;
}, z.boolean().optional());

const nullableEmailSchema = z.preprocess(
  (value) => (value === '' ? null : value),
  z
    .email({ error: 'Email wajib diisi dengan format yang valid' })
    .nullable()
    .optional()
);

const nullableUuidSchema = z.preprocess(
  (value) => (value === '' ? null : value),
  z.string().uuid('ID tidak valid').nullable().optional()
);

const nullablePhoneSchema = z.preprocess(
  (value) => (value === '' ? null : value),
  z.string().max(30, 'Nomor HP maksimal 30 karakter').nullable().optional()
);

export const searchUserQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  location_id: z.string().trim().optional().default(''),
  role: z.enum(Object.values(ROLE)).optional(),
  exclude_self: booleanQuerySchema,
});

export const driverByLocationQuerySchema = z.object({
  location_id: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.string().uuid('ID lokasi tidak valid').optional()
  ),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter')
    .optional(),
  email: nullableEmailSchema,
  phone: nullablePhoneSchema,
});

export const userQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  role: z.enum(Object.values(ROLE)).optional(),
  is_active: booleanQuerySchema,
  page: z.coerce.number().int().min(1, 'Page minimal 1').optional().default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit minimal 1')
    .max(100, 'Limit maksimal 100')
    .optional()
    .default(10),
});

export const updateUserByAdminSchema = z.object({
  employee_id: z.preprocess(
    (value) => (value === '' ? null : value),
    z
      .string()
      .trim()
      .max(50, 'ID pegawai maksimal 50 karakter')
      .nullable()
      .optional()
  ),
  name: z
    .string()
    .trim()
    .min(3, 'Nama minimal 3 karakter')
    .max(150, 'Nama maksimal 150 karakter')
    .optional(),
  email: nullableEmailSchema,
  role: z
    .enum(Object.values(ROLE), { error: 'Role tidak terdaftar' })
    .optional(),
  phone: nullablePhoneSchema,
  position: z.preprocess(
    (value) => (value === '' ? null : value),
    z
      .string()
      .trim()
      .max(100, 'Posisi maksimal 100 karakter')
      .nullable()
      .optional()
  ),
  default_location_id: nullableUuidSchema,
  is_active: z.boolean().optional(),
});
