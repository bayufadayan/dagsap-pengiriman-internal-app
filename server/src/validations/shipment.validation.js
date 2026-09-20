import { z } from 'zod';

import { SHIPMENT_CATEGORY, SHIPMENT_STATUS } from '#constants/enums.constants';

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

const optionalNullableStringSchema = z.preprocess((value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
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

export const shipmentIdParamSchema = z.object({
  id: z.string().uuid('ID shipment tidak valid'),
});

const shipmentFilterSchema = {
  status: z.enum(Object.values(SHIPMENT_STATUS)).optional(),
  created_by_id: optionalUuidSchema('ID pembuat tidak valid'),
  sender_id: optionalUuidSchema('ID pengirim tidak valid'),
  recipient_id: optionalUuidSchema('ID penerima tidak valid'),
  origin_location_id: optionalUuidSchema('ID lokasi asal tidak valid'),
  destination_location_id: optionalUuidSchema('ID lokasi tujuan tidak valid'),
  current_location_id: optionalUuidSchema('ID lokasi saat ini tidak valid'),
  current_box_id: optionalUuidSchema('ID box saat ini tidak valid'),
  current_driver_trip_id: optionalUuidSchema('ID trip driver saat ini tidak valid'),
  is_round_trip: booleanQuerySchema,
};

export const searchShipmentQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  ...shipmentFilterSchema,
});

export const shipmentQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  ...shipmentFilterSchema,
  ...paginationSchema,
});

export const boxQueueShipmentQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  location_id: optionalUuidSchema('ID lokasi tidak valid'),
  ...paginationSchema,
});

const shipmentItemInputSchema = z.object({
  item_name: z
    .string()
    .trim()
    .min(2, 'Nama item minimal 2 karakter')
    .max(200, 'Nama item maksimal 200 karakter'),
  quantity: z.coerce
    .number()
    .int('Quantity harus berupa bilangan bulat')
    .min(1, 'Quantity minimal 1')
    .optional()
    .default(1),
  description: optionalNullableStringSchema,
  img_item_url: optionalNullableStringSchema,
});

export const createShipmentSchema = z.object({
  shipment_category: z.enum(Object.values(SHIPMENT_CATEGORY)),
  sender_id: nullableUuidSchema('ID pengirim tidak valid'),
  sender_name: z
    .string()
    .trim()
    .min(2, 'Nama pengirim minimal 2 karakter')
    .max(150, 'Nama pengirim maksimal 150 karakter'),
  sender_phone: optionalNullableStringSchema,
  recipient_id: nullableUuidSchema('ID penerima tidak valid'),
  recipient_name: z
    .string()
    .trim()
    .min(2, 'Nama penerima minimal 2 karakter')
    .max(150, 'Nama penerima maksimal 150 karakter'),
  recipient_alias: z
    .string()
    .trim()
    .min(2, 'Alias penerima minimal 2 karakter')
    .max(150, 'Alias penerima maksimal 150 karakter')
    .nullish()
    .transform(val => val ?? ''),
  recipient_phone: optionalNullableStringSchema,
  origin_location_id: z.string().uuid('ID lokasi asal tidak valid'),
  destination_location_id: z.string().uuid('ID lokasi tujuan tidak valid'),
  is_round_trip: z.boolean().optional().default(false),
  parent_shipment_id: nullableUuidSchema('ID parent shipment tidak valid'),
  notes: optionalNullableStringSchema,
  items: z.array(shipmentItemInputSchema).optional().default([]),
});

export const confirmShipmentReceivedSchema = z.object({
  notes: optionalNullableStringSchema,
});

export const updateShipmentSchema = z.object({
  code: z.string().trim().min(2, 'Kode shipment minimal 2 karakter').max(80).optional(),
  created_by_id: nullableUuidSchema('ID pembuat tidak valid'),
  sender_id: nullableUuidSchema('ID pengirim tidak valid'),
  sender_name: z.string().trim().min(2).max(150).optional(),
  sender_phone: optionalNullableStringSchema,
  recipient_id: nullableUuidSchema('ID penerima tidak valid'),
  recipient_name: z.string().trim().min(2).max(150).optional(),
  recipient_phone: optionalNullableStringSchema,
  origin_location_id: optionalUuidSchema('ID lokasi asal tidak valid'),
  destination_location_id: optionalUuidSchema('ID lokasi tujuan tidak valid'),
  current_location_id: nullableUuidSchema('ID lokasi saat ini tidak valid'),
  current_box_id: nullableUuidSchema('ID box saat ini tidak valid'),
  current_driver_trip_id: nullableUuidSchema('ID trip driver saat ini tidak valid'),
  status: z.enum(Object.values(SHIPMENT_STATUS)).optional(),
  is_round_trip: z.boolean().optional(),
  parent_shipment_id: nullableUuidSchema('ID parent shipment tidak valid'),
  confirmed_at: nullableDateTimeSchema,
  completed_at: nullableDateTimeSchema,
  cancelled_at: nullableDateTimeSchema,
  notes: optionalNullableStringSchema,
});

export const cancelShipmentSchema = z.object({
  reason: z
    .string({
      required_error: 'Alasan pembatalan wajib diisi',
      invalid_type_error: 'Alasan pembatalan harus berupa teks',
    })
    .trim()
    .min(3, 'Alasan pembatalan minimal 3 karakter')
    .max(500, 'Alasan pembatalan maksimal 500 karakter'),
});

export const createReturnShipmentSchema = z.object({
  sender_name: z
    .string()
    .trim()
    .min(2, 'Nama pengirim minimal 2 karakter')
    .max(150, 'Nama pengirim maksimal 150 karakter')
    .optional(),
  sender_phone: optionalNullableStringSchema,
  recipient_name: z
    .string()
    .trim()
    .min(2, 'Nama penerima minimal 2 karakter')
    .max(150, 'Nama penerima maksimal 150 karakter')
    .optional(),
  recipient_phone: optionalNullableStringSchema,
  notes: optionalNullableStringSchema,
  items: z.array(shipmentItemInputSchema).optional().default([]),
});

export const createComplaintSchema = z.object({
  description: z
    .string({
      required_error: 'Deskripsi komplain wajib diisi',
      invalid_type_error: 'Deskripsi komplain harus berupa teks',
    })
    .trim()
    .min(10, 'Deskripsi komplain minimal 10 karakter')
    .max(1000, 'Deskripsi komplain maksimal 1000 karakter'),
});

export const createDeliveryProofSchema = z.object({
  file_url: z
    .string({
      required_error: 'File URL wajib diisi',
    })
    .trim()
    .min(1, 'File URL tidak boleh kosong')
    .max(255, 'File URL maksimal 255 karakter'),
  notes: optionalNullableStringSchema,
});
