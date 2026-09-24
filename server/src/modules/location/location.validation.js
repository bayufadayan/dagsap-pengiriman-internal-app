import z from 'zod';

import {
  LOCATION_TYPE,
  OPERATION_MODE,
  PICKUP_METHOD,
} from '#shared/constants/enum.constants';

// HELPER SCHEMA
const booleanQuerySchema = z.preprocess((value) => {
  if (value === 'true') return true;
  if (value === 'false') return false;

  return value;
}, z.boolean());

// MAIN SCHEMA
export const getLocationsQuerySchema = z.object({
  q: z.string().trim().max(100).default(''),

  name: z.string().trim().max(150).optional(),
  code: z.string().trim().max(50).optional(),
  type: z.enum(Object.values(LOCATION_TYPE)).optional(),
  operation_mode: z.enum(Object.values(OPERATION_MODE)).optional(),
  pickup_method: z.enum(Object.values(PICKUP_METHOD)).optional(),
  address: z.string().trim().optional(),
  phone: z.string().trim().max(30).optional(),
  is_active: booleanQuerySchema.optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),

  sort_by: z
    .enum([
      'name',
      'code',
      'type',
      'operation_mode',
      'pickup_method',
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

export const getLocationByIdParamsSchema = z.object({
  id: z.string().trim().length(21, 'ID lokasi tidak valid'),
});
