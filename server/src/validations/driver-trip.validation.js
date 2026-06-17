import { z } from 'zod';
import { DRIVER_TRIP_STATUS } from '#constants/enums.constants';


const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === '') return undefined;
  if (value === 'true' || value === true) return true;
  if (value === 'false' || value === false) return false;
  return value;
}, z.boolean().optional());

const nullableUuidSchema = (message = 'ID tidak valid') =>
  z.preprocess((value) => {
    if (value === '') return null;
    return value;
  }, z.string().uuid(message).nullable().optional());

const optionalUuidSchema = (message = 'ID tidak valid') =>
  z.preprocess((value) => {
    if (value === '') return undefined;
    return value;
  }, z.string().uuid(message).optional());

const nullableStringSchema = z.preprocess((value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return String(value).trim();
}, z.string().nullable().optional());

const nullableDateTimeSchema = z.preprocess((value) => {
  if (value === '' || value === null) return null;
  return value;
}, z.union([z.string().min(1), z.date()]).nullable().optional());

const paginationSchema = {
  page: z.coerce.number().int().min(1, 'Page minimal 1').optional().default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit minimal 1')
    .max(100, 'Limit maksimal 100')
    .optional()
    .default(10),
};

export const driverTripIdParamSchema = z.object({
  id: z.string().uuid('ID trip driver tidak valid'),
});

export const searchDriverTripQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  driver_id: optionalUuidSchema('ID driver tidak valid'),
  box_id: optionalUuidSchema('ID box tidak valid'),
  from_location_id: optionalUuidSchema('ID lokasi asal tidak valid'),
  to_location_id: optionalUuidSchema('ID lokasi tujuan tidak valid'),
  status: z.enum(Object.values(DRIVER_TRIP_STATUS)).optional(),
});

export const driverTripQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  driver_id: optionalUuidSchema('ID driver tidak valid'),
  box_id: optionalUuidSchema('ID box tidak valid'),
  from_location_id: optionalUuidSchema('ID lokasi asal tidak valid'),
  to_location_id: optionalUuidSchema('ID lokasi tujuan tidak valid'),
  status: z.enum(Object.values(DRIVER_TRIP_STATUS)).optional(),
  ...paginationSchema,
});

export const updateDriverTripSchema = z.object({
  code: z.string().trim().min(2, 'Kode trip minimal 2 karakter').max(80).optional(),
  driver_id: optionalUuidSchema('ID driver tidak valid'),
  box_id: optionalUuidSchema('ID box tidak valid'),
  from_location_id: optionalUuidSchema('ID lokasi asal tidak valid'),
  to_location_id: nullableUuidSchema('ID lokasi tujuan tidak valid'),
  status: z.enum(Object.values(DRIVER_TRIP_STATUS)).optional(),
  departed_at: nullableDateTimeSchema,
  arrived_at: nullableDateTimeSchema,
  completed_at: nullableDateTimeSchema,
  notes: nullableStringSchema,
});
