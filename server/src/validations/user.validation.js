import { ROLE } from '#constants/enums.constants';
import { z } from 'zod/v4';

// HELPER
const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return value;
}, z.boolean().optional());

// VALIDATION
export const searchUserQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  location_id: z.string().trim().optional().default(''),
  role: z.string().optional(),
  exclude_self: booleanQuerySchema,
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(3, 'Nama lengkap minimal 3 karakter')
    .max(150, 'Nama lengkap maksimal 150 karakter')
    .optional(),
  email: z.email({ error: 'Email wajib diisi dengan format yang valid' }).optional(),
  phone: z.string().min(10, 'Nomor HP tidak valid').optional(),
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
  employee_id: z.string().optional(),
  name: z.string().min(3, 'Nama minimal 3 karakter').optional(),
  email: z.email({ error: 'Email wajib diisi dengan format yang valid' }).optional(),
  role: z
    .enum([ROLE.USER, ROLE.DRIVER, ROLE.PIC, ROLE.SUPER_ADMIN], { error: 'Role tidak terdaftar' })
    .optional(),
  phone: z.string().min(10, 'Nomor HP tidak valid').optional(),
  default_location_id: z.string().optional(),
});
