import z from 'zod';

import { SHIPMENT_CATEGORY, SHIPMENT_STATUS } from '#shared/constants/enum.constants';
import { booleanQuerySchema } from '#shared/utils/validation-helper';

// --------- SCHEMA HELPER ---------
const compactIdSchema = (message) => z.string().regex(/^\d{4}-[0-9a-f]{16}$/, message);

// --------- SCHEMA RULES ---------
export const shipmentItemInputSchema = z.object({
  item_name: z
    .string()
    .trim()
    .min(2, 'Nama item minimal 2 karakter')
    .max(200, 'Nama item maksimal 200 karakter'),
  quantity: z
    .number()
    .int('Jumlah item harus bilangan bulat')
    .positive('Jumlah item minimal 1')
    .optional()
    .default(1),
  description: z.string().trim().nullish(),
  image_management_id: z
    .number()
    .int('ID gambar harus bilangan bulat')
    .positive('ID gambar tidak valid')
    .nullish(),
});

export const createShipmentBodySchema = z.object({
  shipment_category: z.enum(Object.values(SHIPMENT_CATEGORY)),
  sender_id: compactIdSchema('ID pengirim tidak valid').nullish(),
  sender_name: z
    .string()
    .trim()
    .min(2, 'Nama pengirim minimal 2 karakter')
    .max(150, 'Nama pengirim maksimal 150 karakter'),
  sender_phone: z.string().trim().max(30).nullish(),
  recipient_id: compactIdSchema('ID penerima tidak valid').nullish(),
  recipient_name: z
    .string()
    .trim()
    .min(2, 'Nama penerima minimal 2 karakter')
    .max(150, 'Nama penerima maksimal 150 karakter'),
  recipient_alias: z.string().trim().max(150).nullish(),
  recipient_phone: z.string().trim().max(30).nullish(),
  origin_location_id: compactIdSchema('ID lokasi asal tidak valid'),
  destination_location_id: compactIdSchema('ID lokasi tujuan tidak valid'),
  is_round_trip: z.boolean().optional().default(false),
  parent_shipment_id: compactIdSchema('ID parent shipment tidak valid').nullish(),
  notes: z.string().trim().nullish(),
  items: z.array(shipmentItemInputSchema).optional().default([]),
});

export const getShipmentsQuerySchema = z.object({
  q: z.string().trim().max(100).default(''),

  code: z.string().trim().max(80).optional(),
  sender_name: z.string().trim().max(150).optional(),
  recipient_name: z.string().trim().max(150).optional(),
  shipment_category: z.enum(Object.values(SHIPMENT_CATEGORY)).optional(),
  status: z.enum(Object.values(SHIPMENT_STATUS)).optional(),
  origin_location_id: compactIdSchema('ID lokasi asal tidak valid').optional(),
  destination_location_id: compactIdSchema('ID lokasi tujuan tidak valid').optional(),
  current_location_id: compactIdSchema('ID lokasi saat ini tidak valid').optional(),
  is_round_trip: booleanQuerySchema.optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),

  sort_by: z
    .enum(['code', 'status', 'shipment_category', 'created_at'])
    .default('created_at'),
  sort_order: z
    .enum(['asc', 'desc', 'ASC', 'DESC'])
    .transform((value) => value.toUpperCase())
    .default('DESC'),
});

export const getShipmentDetailParamsSchema = z.object({
  id: compactIdSchema('ID pengiriman tidak valid'),
});

export const confirmShipmentParamsSchema = z.object({
  id: compactIdSchema('ID pengiriman tidak valid'),
});

export const forceConfirmShipmentBodySchema = z.object({
  image_management_id: z
    .number()
    .int('ID gambar harus bilangan bulat')
    .positive('ID gambar tidak valid'),

  notes: z.string().trim().max(1000, 'Catatan maksimal 1000 karakter').nullish(),
});

export const cancelShipmentParamsSchema = z.object({
  id: compactIdSchema('ID pengiriman tidak valid'),
});

export const getShipmentTrackingParamsSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Kode pengiriman wajib diisi')
    .max(80, 'Kode pengiriman tidak valid'),
});
