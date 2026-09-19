import { z } from 'zod';

import {
  LOCATION_FLOW_TYPE,
  LOCATION_TYPE,
  PICKUP_ASSIGNMENT_MODE,
} from '#constants/enums.constants';

// HELPER
const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return value;
}, z.boolean().optional());

// VALIDATION SCHEMA
export const searchLocationQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  exclude: z
    .string()
    .trim()
    .optional()
    .default('')
    .transform((val) => {
      if (!val) {
        return [];
      }

      return val.split(',').filter((item) => item.trim() !== '');
    }),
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
    .default(20),
});

export const createLocationSchema = z.object({
  name: z
    .string({ error: 'Nama lokasi wajib diisi' })
    .trim()
    .min(2, 'Nama lokasi minimal 2 karakter')
    .max(150, 'Nama lokasi maksimal 150 karakter')
    .toUpperCase(),
  code: z
    .string()
    .trim()
    .min(2, 'Kode lokasi minimal 2 karakter')
    .max(50, 'Kode lokasi maksimal 50 karakter')
    .toUpperCase()
    .optional()
    .or(z.literal('')),
  type: z
    .enum([LOCATION_TYPE.FACTORY, LOCATION_TYPE.OFFICE, LOCATION_TYPE.OTHER])
    .default(LOCATION_TYPE.OTHER),
  location_flow_type: z
    .enum([LOCATION_FLOW_TYPE.STANDARD, LOCATION_FLOW_TYPE.PIC_LESS])
    .default(LOCATION_FLOW_TYPE.STANDARD),
  pickup_assignment_mode: z
    .enum([PICKUP_ASSIGNMENT_MODE.PIC_ASSIGNED, PICKUP_ASSIGNMENT_MODE.DRIVER_SELF_SERVICE])
    .default(PICKUP_ASSIGNMENT_MODE.DRIVER_SELF_SERVICE),
  address: z
    .string()
    .trim()
    .min(5, 'Alamat lokasi minimal 5 karakter')
    .optional()
    .or(z.literal('')),
  phone: z.string().max(30, 'Nomor telepon maksimal 30 karakter').optional(),
  is_active: z.boolean().optional().default(true),
});

export const locationIdParamSchema = z.object({
  id: z.string().uuid('ID lokasi tidak valid'),
});

export const updateLocationSchema = createLocationSchema.partial();

export const updatePicLocationSchema = createLocationSchema
  .pick({
    name: true,
    code: true,
    type: true,
    location_flow_type: true,
    pickup_assignment_mode: true,
    address: true,
    phone: true,
  })
  .partial();
