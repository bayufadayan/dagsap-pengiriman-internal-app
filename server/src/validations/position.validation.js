import { z } from 'zod/v4';

const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return value;
}, z.boolean().optional());

export const positionIdParamSchema = z.object({
  id: z.string().uuid('ID posisi tidak valid'),
});

export const positionQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  division_id: z.string().uuid('ID divisi tidak valid').optional(),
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

export const searchPositionQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  division_id: z.string().uuid('ID divisi tidak valid').optional(),
});

export const createPositionSchema = z.object({
  name: z
    .string({ error: 'Nama posisi wajib diisi' })
    .trim()
    .min(2, 'Nama posisi minimal 2 karakter')
    .max(100, 'Nama posisi maksimal 100 karakter'),

  code: z
    .string({ error: 'Kode posisi wajib diisi' })
    .trim()
    .min(2, 'Kode posisi minimal 2 karakter')
    .max(20, 'Kode posisi maksimal 20 karakter')
    .transform((value) => value.toUpperCase()),

  level: z.coerce
    .number()
    .int('Level harus berupa angka bulat')
    .min(1, 'Level minimal 1')
    .max(4, 'Level maksimal 4')
    .optional()
    .nullable()
    .transform((value) => value || null),

  division_id: z.string({ error: 'ID divisi wajib diisi' }).uuid('ID divisi tidak valid'),

  is_active: z.boolean().optional().default(true),
});

export const updatePositionSchema = createPositionSchema.partial();
