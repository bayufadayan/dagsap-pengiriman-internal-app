import z from 'zod';

import { ROLE } from '#shared/constants/enum.constants';
import { booleanQuerySchema } from '#shared/utils/validation-helper';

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
