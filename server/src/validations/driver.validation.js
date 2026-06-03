import { z } from 'zod';

const optionalText = z.string().trim().optional().default('');

const scanTypeSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') return value.toUpperCase();
    return value;
  },
  z.enum(['VALIDATE', 'PICKUP', 'DELIVERY', 'ISSUE']).default('VALIDATE')
);

const conditionStatusSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') return value.toUpperCase();
    return value;
  },
  z.enum(['GOOD', 'DAMAGED', 'MISSING']).default('GOOD')
);

export const validateScanSchema = z.object({
  item_code: z.string().trim().min(1, 'Kode barang wajib diisi'),
  assignment_id: z.string().uuid('ID assignment tidak valid').optional(),
  scan_type: scanTypeSchema.optional(),
  notes: optionalText,
});

export const confirmPickupSchema = z.object({
  item_codes: z.array(z.string().trim().min(1, 'Kode barang tidak valid')).optional().default([]),
  notes: optionalText,
});

export const confirmDeliverySchema = z.object({
  route_id: z.string().uuid('ID rute tidak valid').optional(),
  item_codes: z.array(z.string().trim().min(1, 'Kode barang tidak valid')).optional().default([]),
  condition_status: conditionStatusSchema.optional(),
  photo_url: z.string().trim().optional().default(''),
  notes: optionalText,
});

export const reportIssueSchema = z.object({
  issue_type: z.string().trim().min(1, 'Tipe masalah wajib diisi'),
  notes: z.string().trim().min(1, 'Catatan masalah wajib diisi'),
  item_code: z.string().trim().optional().default(''),
  route_id: z.string().uuid('ID rute tidak valid').optional(),
  photo_url: z.string().trim().optional().default(''),
});
