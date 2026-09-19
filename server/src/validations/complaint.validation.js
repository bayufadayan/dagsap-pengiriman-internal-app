import { z } from 'zod';

import { COMPLAINT_STATUS } from '#constants/enums.constants';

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

export const complaintIdParamSchema = z.object({
  id: z.string().uuid('ID komplain tidak valid'),
});

export const searchComplaintQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  reported_by_id: optionalUuidSchema('ID pelapor tidak valid'),
  assigned_to_id: optionalUuidSchema('ID assignee tidak valid'),
  status: z.enum(Object.values(COMPLAINT_STATUS)).optional(),
});

export const complaintQuerySchema = z.object({
  q: z.string().trim().optional().default(''),
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  reported_by_id: optionalUuidSchema('ID pelapor tidak valid'),
  assigned_to_id: optionalUuidSchema('ID assignee tidak valid'),
  status: z.enum(Object.values(COMPLAINT_STATUS)).optional(),
  ...paginationSchema,
});

export const assignComplaintSchema = z.object({
  assigned_to_id: z.string().uuid('ID PIC/admin yang ditugaskan tidak valid'),
  notes: z.string().trim().max(500, 'Catatan maksimal 500 karakter').optional().or(z.literal('')),
});

export const resolveComplaintSchema = z.object({
  resolution_note: z
    .string({
      required_error: 'Catatan penyelesaian wajib diisi',
      invalid_type_error: 'Catatan penyelesaian harus berupa teks',
    })
    .trim()
    .min(5, 'Catatan penyelesaian minimal 5 karakter')
    .max(1000, 'Catatan penyelesaian maksimal 1000 karakter'),
});

export const closeComplaintSchema = z.object({
  notes: z.string().trim().max(1000, 'Catatan maksimal 1000 karakter').optional().or(z.literal('')),
  complete_shipment: z.boolean().optional().default(false),
});

export const updateComplaintSchema = z.object({
  shipment_id: optionalUuidSchema('ID shipment tidak valid'),
  reported_by_id: optionalUuidSchema('ID pelapor tidak valid'),
  assigned_to_id: nullableUuidSchema('ID assignee tidak valid'),
  description: z.string().trim().min(3, 'Deskripsi minimal 3 karakter').optional(),
  status: z.enum(Object.values(COMPLAINT_STATUS)).optional(),
  resolution_note: nullableStringSchema,
  resolved_at: nullableDateTimeSchema,
  closed_at: nullableDateTimeSchema,
});
