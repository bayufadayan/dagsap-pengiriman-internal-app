import { z } from 'zod';
import { BOX_SHIPMENT_STATUS } from '#constants/enums.constants';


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

export const boxShipmentIdParamSchema = z.object({
  id: z.string().uuid('ID box shipment tidak valid'),
});

export const searchBoxShipmentQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  box_id: optionalUuidSchema('ID box tidak valid'),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  added_by_id: optionalUuidSchema('ID penambah tidak valid'),
  source: z.enum(Object.values(BOX_SHIPMENT_STATUS)).optional(),
});

export const boxShipmentQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  box_id: optionalUuidSchema('ID box tidak valid'),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  added_by_id: optionalUuidSchema('ID penambah tidak valid'),
  source: z.enum(Object.values(BOX_SHIPMENT_STATUS)).optional(),
  ...paginationSchema,
});

export const updateBoxShipmentSchema = z.object({
  box_id: optionalUuidSchema('ID box tidak valid'),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  added_by_id: nullableUuidSchema('ID penambah tidak valid'),
  source: z.enum(Object.values(BOX_SHIPMENT_STATUS)).optional(),
  added_at: nullableDateTimeSchema,
  removed_at: nullableDateTimeSchema,
});
