import z from 'zod';

import { BOXES_STATUS, TRIP_STATUS, PICKUP_CANCELLATION_STATUS } from '#shared/constants/enum.constants';

const compactId = z.string().trim().regex(/^\d{4}-[0-9a-f]{16}$/, 'ID tidak valid');
export const entityParams = z.object({ id: compactId });

const pageFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).optional(),
  sort_order: z.enum(['ASC', 'DESC', 'asc', 'desc']).transform((value) => value.toUpperCase()).default('DESC'),
};
export const boxesQuery = z.object({
  ...pageFields,
  status: z.enum(Object.values(BOXES_STATUS)).optional(),
  location_id: compactId.optional(),
  sort_by: z.enum(['created_at', 'code', 'status', 'box_date']).default('created_at'),
});
export const tripsQuery = z.object({
  ...pageFields,
  status: z.enum(Object.values(TRIP_STATUS)).optional(),
  from_location_id: compactId.optional(),
  driver_id: compactId.optional(),
  sort_by: z.enum(['created_at', 'code', 'status', 'departed_at']).default('created_at'),
});
export const cancellationsQuery = z.object({
  ...pageFields,
  status: z.enum(Object.values(PICKUP_CANCELLATION_STATUS)).optional(),
  origin_location_id: compactId.optional(),
  sort_by: z.enum(['created_at', 'requested_at', 'status', 'trip_code']).default('requested_at'),
});
const reason = z.string().trim().min(10, 'Alasan minimal 10 karakter').max(1000);
export const reasonBody = z.object({ reason });
export const createBoxBody = z.object({
  origin_location_id: compactId,
  name: z.string().trim().min(1).max(120).nullable().optional(),
  destination_location_id: compactId.nullable().optional(),
  reason,
});
export const boxActionBody = z.object({
  reason,
  name: z.string().trim().min(1).max(120).nullable().optional(),
  destination_location_id: compactId.nullable().optional(),
  shipment_ids: z.array(compactId).min(1).max(100).refine((ids) => new Set(ids).size === ids.length, 'Shipment duplikat').optional(),
  driver_id: compactId.optional(),
  kenek_id: compactId.nullable().optional(),
  to_location_id: compactId.optional(),
  target_box_id: compactId.optional(),
  courier_id: compactId.optional(),
  on_behalf_of_user_id: compactId.optional(),
}).strict();
export const changeCrewBody = z.object({
  driver_id: compactId,
  kenek_id: compactId.nullable().optional(),
  reason,
}).strict().refine((value) => !value.kenek_id || value.driver_id !== value.kenek_id, { path: ['kenek_id'], message: 'Driver dan kenek harus berbeda' });
export const manualPickupBody = z.object({
  driver_id: compactId,
  box_id: compactId,
  to_location_id: compactId,
  reason,
}).strict();
export const departBody = z.object({
  shipment_ids: z.array(compactId).min(1).max(100).refine((ids) => new Set(ids).size === ids.length),
  reason,
}).strict();
export const arriveBody = z.object({
  shipment_ids: z.string().transform((value, context) => {
    try { return JSON.parse(value); } catch { context.addIssue({ code: 'custom', message: 'shipment_ids bukan JSON valid' }); return z.NEVER; }
  }).pipe(z.array(compactId).min(1).max(100)),
  notes: z.string().trim().max(1000).nullish(),
  reason,
}).strict();
export const createCancellationBody = z.object({
  driver_trip_id: compactId,
  reason,
}).strict();
export const reviewCancellationBody = z.object({
  notes: reason,
}).strict();
