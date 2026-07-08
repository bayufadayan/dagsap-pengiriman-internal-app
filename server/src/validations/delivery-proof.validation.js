import { z } from 'zod';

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

export const deliveryProofIdParamSchema = z.object({
  id: z.string().uuid('ID bukti pengiriman tidak valid'),
});

export const searchDeliveryProofQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  uploaded_by_id: optionalUuidSchema('ID uploader tidak valid'),
});

export const deliveryProofQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  uploaded_by_id: optionalUuidSchema('ID uploader tidak valid'),
  ...paginationSchema,
});

export const updateDeliveryProofSchema = z.object({
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  uploaded_by_id: nullableUuidSchema('ID uploader tidak valid'),
  file_url: z.string().trim().min(1, 'File URL wajib diisi').max(255).optional(),
  notes: nullableStringSchema,
});

export const createDeliveryProofSchema = z.object({
  shipment_id: z.string().uuid('ID shipment wajib diisi dan harus valid'),
  uploaded_by_id: nullableUuidSchema('ID uploader tidak valid'),
  file_url: z.string().trim().min(1, 'File URL wajib diisi').max(255, 'File URL maksimal 255 karakter'),
  notes: nullableStringSchema,
});