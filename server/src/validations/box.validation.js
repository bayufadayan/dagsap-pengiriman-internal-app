import { z } from 'zod';

import { BOXES_STATUS } from '#constants/enums.constants';

const optionalUuidSchema = (message = 'ID tidak valid') =>
  z.preprocess((value) => {
    if (value === '') return undefined;
    return value;
  }, z.string().uuid(message).optional());

const optionalStringSchema = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return undefined;
  return String(value).trim();
}, z.string().optional());

const nullableStringSchema = z.preprocess((value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  return String(value).trim();
}, z.string().nullable().optional());

const optionalBoxNameSchema = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return undefined;
  return String(value).trim();
}, z.string().min(1, 'Nama box tidak boleh kosong').max(120, 'Nama box maksimal 120 karakter').optional());

const nullableBoxNameSchema = z.preprocess((value) => {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === '') return null;
  return String(value).trim();
}, z.string().min(1, 'Nama box tidak boleh kosong').max(120, 'Nama box maksimal 120 karakter').nullable().optional());

const nullableDateTimeSchema = z.preprocess(
  (value) => {
    if (value === '' || value === null) return null;
    return value;
  },
  z
    .union([z.string().min(1), z.date()])
    .nullable()
    .optional()
);

const dateOnlySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD');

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

const booleanQuerySchema = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();

    if (['true', '1', 'yes', 'y'].includes(normalized)) return true;
    if (['false', '0', 'no', 'n'].includes(normalized)) return false;
  }

  return value;
}, z.boolean());

// ---------------- BOX SERVICE ----------------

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

export const manualPickupOptionsQuerySchema = z.object({
  destination_location_id: z.string().uuid('ID lokasi tujuan tidak valid'),
  origin_location_id: optionalUuidSchema('ID lokasi asal tidak valid'),
  q: z.string().trim().optional().default(''),
  page: paginationSchema.page,
  limit: paginationSchema.limit.default(20),
});

export const createBoxSchema = z.object({
  location_id: z.string().uuid('ID lokasi tidak valid'),
  destination_location_id: optionalUuidSchema('ID lokasi tujuan tidak valid'),
  box_date: dateOnlySchema,
  name: optionalBoxNameSchema,
  notes: nullableStringSchema,
});

export const scanShipmentToBoxSchema = z
  .object({
    shipment_id: optionalUuidSchema('ID shipment tidak valid'),
    shipment_code: optionalStringSchema.pipe(
      z
        .string()
        .trim()
        .min(2, 'Kode shipment minimal 2 karakter')
        .max(80)
        .optional()
    ),
    notes: nullableStringSchema,
  })
  .refine((data) => Boolean(data.shipment_id || data.shipment_code), {
    message: 'shipment_id atau shipment_code wajib diisi',
    path: ['shipment_code'],
  });

export const lockBoxSchema = z.object({
  notes: nullableStringSchema,
});

export const assignDriverSchema = z.object({
  driver_id: z.string().uuid('ID driver tidak valid'),
  to_location_id: z.string().uuid('ID lokasi tujuan tidak valid'),
  notes: nullableStringSchema,
});

export const updateBoxSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'Kode box minimal 2 karakter')
    .max(80)
    .optional(),
  name: nullableBoxNameSchema,
  location_id: optionalUuidSchema('ID lokasi tidak valid'),
  destination_location_id: optionalUuidSchema('ID lokasi tujuan tidak valid'),
  box_date: dateOnlySchema.optional(),
  status: z.enum(Object.values(BOXES_STATUS)).optional(),
  locked_at: nullableDateTimeSchema,
  picked_up_at: nullableDateTimeSchema,
  completed_at: nullableDateTimeSchema,
  notes: nullableStringSchema,
});

export const openBoxQuerySchema = z.object({
  location_id: z.string().uuid('ID lokasi tidak valid'),
  date: dateOnlySchema,
});

export const boxShipmentsQuerySchema = z.object({
  active_only: booleanQuerySchema.optional().default(true),
});

export const removeShipmentFromBoxSchema = z.object({
  shipment_id: z.string().uuid('ID shipment tidak valid'),
  reason: z
    .string({
      required_error: 'Alasan mengeluarkan shipment wajib diisi',
      invalid_type_error: 'Alasan mengeluarkan shipment harus berupa teks',
    })
    .trim()
    .min(3, 'Alasan mengeluarkan shipment minimal 3 karakter')
    .max(500, 'Alasan mengeluarkan shipment maksimal 500 karakter'),
});
