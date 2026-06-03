import { z } from 'zod';

const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return value;
}, z.boolean().optional());

export const divisionIdParamSchema = z.object({
  id: z.string().uuid('ID divisi tidak valid'),
});

export const divisionQuerySchema = z.object({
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

export const searchDivisionQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
});

export const createDivisionSchema = z.object({
  name: z
    .string({ error: 'Nama divisi wajib diisi' })
    .trim()
    .min(2, 'Nama divisi minimal 2 karakter')
    .max(100, 'Nama divisi maksimal 100 karakter'),

  code: z
    .string({ error: 'Kode divisi wajib diisi' })
    .trim()
    .min(2, 'Kode divisi minimal 2 karakter')
    .max(20, 'Kode divisi maksimal 20 karakter')
    .transform((value) => value.toUpperCase()),

  is_active: z.boolean().optional().default(true),
});

export const updateDivisionSchema = createDivisionSchema.partial();
