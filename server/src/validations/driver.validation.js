import { z } from 'zod';

const normalizeUpperCase = (value) => {
  if (typeof value === 'string') {
    return value.trim().toUpperCase();
  }

  return value;
};

const optionalTextSchema = z
  .union([
    z.string().trim().max(500, 'Catatan maksimal 500 karakter'),
    z.literal(''),
    z.null(),
    z.undefined(),
  ])
  .optional()
  .transform((value) => {
    if (value === '' || value === null || value === undefined) {
      return '';
    }

    return value;
  });

const optionalUrlSchema = z
  .union([
    z.string().trim().url('URL foto tidak valid'),
    z.string().trim().startsWith('/uploads/', 'Path foto harus dari folder uploads'),
    z.literal(''),
    z.null(),
    z.undefined(),
  ])
  .optional()
  .transform((value) => {
    if (value === '' || value === null || value === undefined) {
      return null;
    }

    return value;
  });

const uuidSchema = (message = 'ID tidak valid') => {
  return z.string().uuid(message);
};

const itemCodeSchema = z
  .string({
    required_error: 'Kode barang wajib diisi',
    invalid_type_error: 'Kode barang harus berupa teks',
  })
  .trim()
  .min(1, 'Kode barang wajib diisi')
  .max(100, 'Kode barang maksimal 100 karakter');

const itemCodesSchema = z
  .array(itemCodeSchema, {
    required_error: 'Daftar kode barang wajib diisi',
    invalid_type_error: 'Daftar kode barang harus berupa array',
  })
  .min(1, 'Minimal satu kode barang wajib dikirim');

const scanTypeSchema = z.preprocess(
  normalizeUpperCase,
  z.enum(['VALIDATE', 'PICKUP', 'DELIVERY'], {
    message: 'Tipe scan harus salah satu dari: VALIDATE, PICKUP, DELIVERY',
  })
);

const conditionStatusSchema = z.preprocess(
  normalizeUpperCase,
  z.enum(['GOOD', 'DAMAGED', 'MISSING'], {
    message: 'Kondisi barang harus salah satu dari: GOOD, DAMAGED, MISSING',
  })
);

const issueTypeSchema = z.preprocess(
  normalizeUpperCase,
  z.enum(['DELAYED', 'DAMAGED', 'MISSING', 'OTHER'], {
    message: 'Tipe masalah harus salah satu dari: DELAYED, DAMAGED, MISSING, OTHER',
  })
);

// POST /api/drivers/tasks/:assignmentId/scan
export const scanItemSchema = z
  .object({
    item_code: itemCodeSchema,

    route_id: uuidSchema('ID rute tidak valid')
      .optional()
      .nullable()
      .transform((value) => value || null),

    scan_type: scanTypeSchema.optional().default('VALIDATE'),

    notes: optionalTextSchema,
  })
  .strict();

// POST /api/drivers/tasks/:assignmentId/confirm-pickup
export const confirmPickupSchema = z
  .object({
    item_codes: itemCodesSchema,

    notes: optionalTextSchema,
  })
  .strict();

// POST /api/drivers/tasks/:assignmentId/confirm-delivery
export const confirmDeliverySchema = z
  .object({
    route_id: uuidSchema('ID rute tidak valid')
      .optional()
      .nullable()
      .transform((value) => value || null),

    item_codes: itemCodesSchema,

    condition_status: conditionStatusSchema.optional().default('GOOD'),

    photo_url: optionalUrlSchema,

    notes: optionalTextSchema,
  })
  .strict();

// POST /api/drivers/tasks/:assignmentId/report-issue
export const reportIssueSchema = z
  .object({
    issue_type: issueTypeSchema,

    notes: z
      .string({
        required_error: 'Catatan masalah wajib diisi',
        invalid_type_error: 'Catatan masalah harus berupa teks',
      })
      .trim()
      .min(1, 'Catatan masalah wajib diisi')
      .max(500, 'Catatan masalah maksimal 500 karakter'),

    item_code: z
      .string()
      .trim()
      .max(100, 'Kode barang maksimal 100 karakter')
      .optional()
      .default(''),

    route_id: uuidSchema('ID rute tidak valid')
      .optional()
      .nullable()
      .transform((value) => value || null),

    photo_url: optionalUrlSchema,
  })
  .strict();
