import z from 'zod';

import {
  LOCATION_TYPE,
  OPERATION_MODE,
  PICKUP_METHOD,
} from '#shared/constants/enum.constants';
import { booleanQuerySchema } from '#shared/utils/validation-helper';

export const createLocationBodySchema = z.object({
  name: z
    .string({ required_error: 'Nama lokasi wajib diisi' })
    .trim()
    .min(1, 'Nama lokasi tidak boleh kosong')
    .max(150, 'Nama lokasi maksimal 150 karakter'),

  code: z
    .string()
    .trim()
    .max(50, 'Kode lokasi maksimal 50 karakter')
    .optional(),

  type: z.enum(Object.values(LOCATION_TYPE)).default(LOCATION_TYPE.OFFICE),

  operation_mode: z
    .enum(Object.values(OPERATION_MODE))
    .default(OPERATION_MODE.STANDARD),

  pickup_method: z
    .enum(Object.values(PICKUP_METHOD))
    .default(PICKUP_METHOD.DRIVER_SELF_SERVICE),

  area: z.string().trim().max(150).nullable().optional(),
  city: z.string().trim().max(150).nullable().optional(),
  address: z.string().trim().nullable().optional(),

  phone: z
    .string()
    .trim()
    .max(30, 'Nomor telepon maksimal 30 karakter')
    .nullable()
    .optional(),

  is_active: z.boolean().default(true),
});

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

export const updateLocationBodySchema = z
  .object({
    name: z.string().trim().min(1).max(150).optional(),
    code: z.string().trim().min(1).max(50).optional(),
    type: z.enum(Object.values(LOCATION_TYPE)).optional(),
    operation_mode: z.enum(Object.values(OPERATION_MODE)).optional(),
    pickup_method: z.enum(Object.values(PICKUP_METHOD)).optional(),
    area: z.string().trim().max(150).nullable().optional(),
    city: z.string().trim().max(150).nullable().optional(),
    address: z.string().trim().nullable().optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Minimal satu field harus diubah',
  });
