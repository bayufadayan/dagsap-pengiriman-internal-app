import { z } from 'zod';

import { NOTIFICATION_LOG_TYPE } from '#constants/enums.constants';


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

export const notificationLogIdParamSchema = z.object({
  id: z.string().uuid('ID notifikasi tidak valid'),
});

export const searchNotificationLogQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  receiver_id: optionalUuidSchema('ID penerima tidak valid'),
  sender_id: optionalUuidSchema('ID pengirim tidak valid'),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  complaint_id: optionalUuidSchema('ID komplain tidak valid'),
  type: z.enum(Object.values(NOTIFICATION_LOG_TYPE)).optional(),
  is_read: booleanQuerySchema,
});

export const notificationLogQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  receiver_id: optionalUuidSchema('ID penerima tidak valid'),
  sender_id: optionalUuidSchema('ID pengirim tidak valid'),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  complaint_id: optionalUuidSchema('ID komplain tidak valid'),
  type: z.enum(Object.values(NOTIFICATION_LOG_TYPE)).optional(),
  is_read: booleanQuerySchema,
  ...paginationSchema,
});

export const updateNotificationLogSchema = z.object({
  receiver_id: optionalUuidSchema('ID penerima tidak valid'),
  sender_id: nullableUuidSchema('ID pengirim tidak valid'),
  shipment_id: nullableUuidSchema('ID shipment tidak valid'),
  complaint_id: nullableUuidSchema('ID komplain tidak valid'),
  type: z.enum(Object.values(NOTIFICATION_LOG_TYPE)).optional(),
  title: z.string().trim().min(2, 'Judul minimal 2 karakter').max(150).optional(),
  message: z.string().trim().min(2, 'Pesan minimal 2 karakter').optional(),
  payload: z.any().nullable().optional(),
  is_read: z.boolean().optional(),
  read_at: nullableDateTimeSchema,
});
