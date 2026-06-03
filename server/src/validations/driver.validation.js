import { z } from 'zod';

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || '');

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || '');

const uuidSchema = (message = 'ID tidak valid') => z.string().uuid(message);

const itemCodeSchema = z
  .string({
    required_error: 'Kode barang wajib diisi',
    invalid_type_error: 'Kode barang harus berupa teks',
  })
  .trim()
  .min(1, 'Kode barang wajib diisi')
  .max(50, 'Kode barang maksimal 50 karakter');

const itemCodesSchema = z
  .array(itemCodeSchema, {
    invalid_type_error: 'Daftar kode barang harus berupa array',
  })
  .optional()
  .default([]);

const toUpperCase = (value) => {
  if (typeof value === 'string') return value.trim().toUpperCase();
  return value;
};

// ─── Enum Schemas ─────────────────────────────────────────────────────────

const scanTypeSchema = z.preprocess(
  toUpperCase,
  z.enum(['VALIDATE', 'PICKUP', 'DELIVERY', 'ISSUE'], {
    errorMap: () => ({
      message: 'Tipe scan harus salah satu dari: VALIDATE, PICKUP, DELIVERY, ISSUE',
    }),
  })
);

const conditionStatusSchema = z.preprocess(
  toUpperCase,
  z.enum(['GOOD', 'DAMAGED', 'MISSING'], {
    errorMap: () => ({
      message: 'Kondisi barang harus salah satu dari: GOOD, DAMAGED, MISSING',
    }),
  })
);

const issueTypeSchema = z.preprocess(
  toUpperCase,
  z.enum(['DELAYED', 'DAMAGED', 'MISSING', 'OTHER'], {
    errorMap: () => ({
      message: 'Tipe masalah harus salah satu dari: DELAYED, DAMAGED, MISSING, OTHER',
    }),
  })
);

// ─── POST /api/drivers/tasks/:assignmentId/scan ───────────────────────────

export const scanItemSchema = z.object({
  item_code: itemCodeSchema,

  scan_type: scanTypeSchema.optional().default('VALIDATE'),

  notes: optionalText,
});

// ─── POST /api/drivers/tasks/:assignmentId/confirm-pickup ─────────────────

export const confirmPickupSchema = z.object({
  item_codes: itemCodesSchema,

  notes: optionalText,
});

// ─── POST /api/drivers/tasks/:assignmentId/confirm-delivery ───────────────

export const confirmDeliverySchema = z.object({
  route_id: uuidSchema('ID rute tidak valid').optional(),

  item_codes: itemCodesSchema,

  condition_status: conditionStatusSchema.optional().default('GOOD'),

  photo_url: optionalUrl,

  notes: optionalText,
});

// ─── POST /api/drivers/tasks/:assignmentId/report-issue ───────────────────

export const reportIssueSchema = z.object({
  issue_type: issueTypeSchema,

  notes: z
    .string({
      required_error: 'Catatan masalah wajib diisi',
      invalid_type_error: 'Catatan masalah harus berupa teks',
    })
    .trim()
    .min(1, 'Catatan masalah wajib diisi')
    .max(500, 'Catatan masalah maksimal 500 karakter'),

  item_code: z.string().trim().optional().default(''),

  route_id: uuidSchema('ID rute tidak valid').optional(),

  photo_url: optionalUrl,
});
