import { z } from 'zod';

const optionalNullableText = (max, fieldName) =>
  z
    .string()
    .trim()
    .max(max, `${fieldName} maksimal ${max} karakter`)
    .optional()
    .nullable()
    .transform((value) => value || null);

const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return value;
}, z.boolean().optional());

export const locationIdParamSchema = z.object({
  id: z.string().uuid('ID lokasi tidak valid'),
});

export const locationQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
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

export const searchLocationQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
});

export const createLocationSchema = z.object({
  name: z
    .string({ error: 'Nama lokasi wajib diisi' })
    .trim()
    .min(2, 'Nama lokasi minimal 2 karakter')
    .max(150, 'Nama lokasi maksimal 150 karakter'),

  code: z
    .string({ error: 'Kode lokasi wajib diisi' })
    .trim()
    .min(2, 'Kode lokasi minimal 2 karakter')
    .max(50, 'Kode lokasi maksimal 50 karakter')
    .transform((value) => value.toUpperCase()),

  address: z
    .string({ error: 'Alamat lokasi wajib diisi' })
    .trim()
    .min(5, 'Alamat lokasi minimal 5 karakter'),

  building: optionalNullableText(100, 'Gedung'),
  floor: optionalNullableText(50, 'Lantai'),
  room: optionalNullableText(100, 'Ruangan'),
  department: optionalNullableText(100, 'Departemen'),
  notes: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((value) => value || null),

  is_active: z.boolean().optional().default(true),
});

export const updateLocationSchema = createLocationSchema.partial();
