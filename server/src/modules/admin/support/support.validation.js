import z from 'zod';

import {
  ALLOWED_FILE_SOURCE_TYPES,
  ALLOWED_IMAGE_SOURCE_TYPES,
  IMAGE_SOURCE_TYPE,
} from '#modules/upload/upload.constant';
import { CODE_SEQUENCE_TYPE } from '#shared/constants/enum.constants';

const numericId = z.coerce.number().int().positive();
const compactId = z.string().regex(/^\d{4}-[0-9a-f]{16}$/, 'ID tidak valid');
const reason = z.string().trim().min(10, 'Alasan minimal 10 karakter').max(1000);
const listFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort_order: z.enum(['ASC', 'DESC', 'asc', 'desc']).transform((value) => value.toUpperCase()).default('DESC'),
};
const dateRange = { from: z.iso.date().optional(), to: z.iso.date().optional() };
const validDateRange = (value) => !value.from || !value.to || value.from <= value.to;

export const imageParams = z.object({ id: numericId });
export const imagesQuery = z.object({
  ...listFields, ...dateRange,
  q: z.string().trim().max(100).optional(),
  source_type: z.enum([
    ...ALLOWED_IMAGE_SOURCE_TYPES,
    IMAGE_SOURCE_TYPE.USER_SIGNATURE,
    ...ALLOWED_FILE_SOURCE_TYPES,
    'manual',
  ]).optional(),
  uploaded_by_id: compactId.optional(),
  is_deleted: z.enum(['true', 'false']).optional(),
  sort_by: z.enum(['id', 'created_at', 'file_name', 'file_size']).default('created_at'),
}).refine(validDateRange, { path: ['to'], message: 'Rentang tanggal tidak valid' });
export const imageUploadBody = z.object({
  source_type: z.enum(ALLOWED_IMAGE_SOURCE_TYPES),
  reason: reason.optional(),
}).strict();
export const manualUploadBody = z.object({ reason: reason.optional() }).strict();
export const reasonBody = z.object({ reason }).strict();

export const proofParams = z.object({ id: numericId });
export const proofsQuery = z.object({
  ...listFields, ...dateRange,
  q: z.string().trim().max(100).optional(),
  shipment_id: compactId.optional(),
  uploaded_by_id: compactId.optional(),
  sort_by: z.enum(['id', 'created_at']).default('created_at'),
}).refine(validDateRange, { path: ['to'], message: 'Rentang tanggal tidak valid' });
export const proofReviewBody = z.object({ decision: z.enum(['approved', 'rejected']), reason }).strict();
export const proofCorrectionBody = z.object({
  image_management_id: numericId,
  notes: z.string().trim().max(1000).nullable().optional(),
  reason,
}).strict();

export const sequenceParams = z.object({ id: numericId });
export const sequencesQuery = z.object({
  ...listFields, ...dateRange,
  entity_type: z.enum(Object.values(CODE_SEQUENCE_TYPE)).optional(),
  location_id: compactId.optional(),
  sort_by: z.enum(['id', 'sequence_date', 'entity_type', 'last_number', 'created_at']).default('sequence_date'),
}).refine(validDateRange, { path: ['to'], message: 'Rentang tanggal tidak valid' });
export const sequenceCorrectionBody = z.object({
  last_number: z.coerce.number().int().min(1).max(2147483647),
  reason,
}).strict();
