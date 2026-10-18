import z from 'zod';

import { SHIPMENT_CATEGORY, SHIPMENT_STATUS, SHIPMENT_TRACKING_EVENT } from '#shared/constants/enum.constants';
import { createShipmentBodySchema } from '#modules/shipment/shipment.validation';

const id = z.string().regex(/^\d{4}-[0-9a-f]{16}$/, 'ID tidak valid');
const optionalId = id.nullable();
const reason = z.string().trim().min(10, 'Alasan minimal 10 karakter').max(1000);
const numberId = z.coerce.number().int().positive();

export const shipmentParams = z.object({ id });
export const trackingParams = z.object({ id: numberId });
export const itemParams = z.object({ id, itemId: numberId });

export const shipmentListQuery = z.object({
  q: z.string().trim().max(100).default(''),
  status: z.enum(Object.values(SHIPMENT_STATUS)).optional(),
  shipment_category: z.enum(Object.values(SHIPMENT_CATEGORY)).optional(),
  origin_location_id: id.optional(),
  destination_location_id: id.optional(),
  created_by_id: id.optional(),
  sender_id: id.optional(),
  recipient_id: id.optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort_by: z.enum(['code', 'status', 'shipment_category', 'created_at', 'updated_at']).default('created_at'),
  sort_order: z.enum(['asc', 'desc', 'ASC', 'DESC']).transform((value) => value.toUpperCase()).default('DESC'),
}).refine((data) => !data.from || !data.to || data.from <= data.to, { path: ['to'], message: 'Tanggal akhir tidak boleh lebih awal' });

export const trackingListQuery = z.object({
  q: z.string().trim().max(100).default(''),
  shipment_id: id.optional(),
  event_type: z.enum(Object.values(SHIPMENT_TRACKING_EVENT)).optional(),
  actor_id: id.optional(),
  location_id: id.optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort_by: z.enum(['created_at', 'event_type', 'id']).default('created_at'),
  sort_order: z.enum(['asc', 'desc', 'ASC', 'DESC']).transform((value) => value.toUpperCase()).default('DESC'),
}).refine((data) => !data.from || !data.to || data.from <= data.to, { path: ['to'], message: 'Tanggal akhir tidak boleh lebih awal' });

export const adminCreateShipment = createShipmentBodySchema.extend({
  on_behalf_of_user_id: id.nullable().optional(),
});

export const adminUpdateShipment = z.object({
  sender_id: optionalId.optional(),
  sender_name: z.string().trim().min(2).max(150).optional(),
  sender_phone: z.string().trim().max(30).nullable().optional(),
  recipient_id: optionalId.optional(),
  recipient_name: z.string().trim().min(2).max(150).optional(),
  recipient_alias: z.string().trim().max(150).nullable().optional(),
  recipient_phone: z.string().trim().max(30).nullable().optional(),
  notes: z.string().trim().nullable().optional(),
  reason: reason,
}).strict().refine((value) => Object.keys(value).some((key) => key !== 'reason'), { message: 'Minimal satu field harus diubah' });

export const adminCreateItem = z.object({
  item_name: z.string().trim().min(2).max(200),
  quantity: z.coerce.number().int().min(1),
  description: z.string().trim().nullable().optional(),
  image_management_id: numberId.nullable().optional(),
}).strict();
export const adminUpdateItem = adminCreateItem.partial().extend({ reason }).strict().refine(
  (value) => Object.keys(value).some((key) => key !== 'reason'), { message: 'Minimal satu field harus diubah' }
);
export const reasonBody = z.object({ reason }).strict();
export const forceConfirmBody = z.object({ image_management_id: numberId, notes: z.string().trim().max(1000).nullable().optional(), reason }).strict();
