import { z } from 'zod';
import { BOXES_STATUS } from '#constants/enums.constants';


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

export const boxIdParamSchema = z.object({
  id: z.string().uuid('ID box tidak valid'),
});

export const searchBoxQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  location_id: optionalUuidSchema('ID lokasi tidak valid'),
  status: z.enum(Object.values(BOXES_STATUS)).optional(),
  box_date: z.string().trim().optional(),
});

export const boxQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  location_id: optionalUuidSchema('ID lokasi tidak valid'),
  status: z.enum(Object.values(BOXES_STATUS)).optional(),
  box_date: z.string().trim().optional(),
  ...paginationSchema,
});

export const updateBoxSchema = z.object({
  code: z.string().trim().min(2, 'Kode box minimal 2 karakter').max(80).optional(),
  location_id: optionalUuidSchema('ID lokasi tidak valid'),
  box_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD').optional(),
  status: z.enum(Object.values(BOXES_STATUS)).optional(),
  locked_at: nullableDateTimeSchema,
  picked_up_at: nullableDateTimeSchema,
  completed_at: nullableDateTimeSchema,
  notes: nullableStringSchema,
});
