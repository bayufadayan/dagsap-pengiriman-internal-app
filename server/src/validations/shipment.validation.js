import { z } from 'zod';

// ─── Shared helpers ────────────────────────────────────────────────

const optionalText = z.string().trim().optional().default('');

const optionalNullableText = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => value || '');

const booleanFromFormData = z.preprocess((value) => {
  if (value === true || value === false) return value;

  if (typeof value === 'string') {
    const normalizedValue = value.toLowerCase().trim();

    if (normalizedValue === 'true') return true;
    if (normalizedValue === 'false') return false;
    if (normalizedValue === '1') return true;
    if (normalizedValue === '0') return false;
  }

  return value;
}, z.boolean().default(false));

const itemTypeSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') return value.toLowerCase().trim();
    return value;
  },
  z.enum(['document', 'package'], {
    message: 'Tipe barang harus document atau package',
  })
);

const shipmentStatusSchema = z.preprocess(
  (value) => {
    if (!value) return undefined;
    if (typeof value === 'string') return value.toUpperCase().trim();
    return value;
  },
  z
    .enum(
      [
        'PENDING',
        'DRIVER_ASSIGNED',
        'IN_TRANSIT',
        'PARTIAL_DELIVERED',
        'COMPLETED',
        'CANCELLED',
        'DELAYED',
        'FAILED',
      ],
      {
        message: 'Status shipment tidak valid',
      }
    )
    .optional()
);

// ─── Create Shipment ────────────────────────────────────────────────
// Dipakai di:
// POST /api/shipments

export const createShipmentSchema = z.object({
  title: z
    .string({
      required_error: 'Judul wajib diisi',
      invalid_type_error: 'Judul harus berupa teks',
    })
    .trim()
    .min(3, 'Judul wajib diisi minimal 3 karakter'),

  description: optionalText,

  is_round_trip: booleanFromFormData,

  routes: z
    .array(
      z.object({
        recipient_user_id: z
          .string({
            required_error: 'ID penerima wajib diisi',
          })
          .uuid('ID penerima tidak valid'),

        office_location_id: z
          .string({
            required_error: 'ID lokasi wajib diisi',
          })
          .uuid('ID lokasi tidak valid'),

        notes: optionalText,
      })
    )
    .min(1, 'Minimal harus ada 1 rute tujuan'),

  items: z
    .array(
      z.object({
        item_name: z
          .string({
            required_error: 'Nama barang wajib diisi',
          })
          .trim()
          .min(1, 'Nama barang wajib diisi'),

        item_type: itemTypeSchema.default('package'),

        description: optionalText,
      })
    )
    .min(1, 'Minimal harus ada 1 barang dikirim'),
});

// ─── Get All Shipments Query ────────────────────────────────────────
// Dipakai di:
// GET /api/shipments?status=&q=&page=&limit=

export const getShipmentsQuerySchema = z.object({
  status: shipmentStatusSchema,

  q: z.string().trim().optional().default(''),

  page: z.coerce
    .number()
    .int('Page harus berupa angka bulat')
    .min(1, 'Page minimal 1')
    .optional()
    .default(1),

  limit: z.coerce
    .number()
    .int('Limit harus berupa angka bulat')
    .min(1, 'Limit minimal 1')
    .max(100, 'Limit maksimal 100')
    .optional()
    .default(10),
});

// ─── Assign Driver ─────────────────────────────────────────────────
// Dipakai di:
// PATCH /api/shipments/:id/assign-driver

export const assignDriverSchema = z.object({
  driver_user_id: z
    .string({
      required_error: 'ID Driver wajib diisi',
    })
    .uuid('ID Driver tidak valid'),
});

// ─── Cancel Shipment ────────────────────────────────────────────────
// Dipakai di:
// PATCH /api/shipments/:id/cancel
//
// Service membutuhkan:
// cancelShipmentService(shipmentId, actor, { reason })

export const cancelShipmentSchema = z.object({
  reason: optionalNullableText,
});

// ─── Confirm Receive ────────────────────────────────────────────────
// Dipakai di:
// PATCH /api/shipments/incoming/:routeId/confirm-receive
//
// Service membutuhkan:
// confirmReceiveService(routeId, receiverId, { notes })

export const confirmReceiveSchema = z.object({
  notes: optionalNullableText,
});

// ─── Optional aliases / backward compatibility ─────────────────────
// Ini boleh dipertahankan kalau masih ada file lama yang import nama ini.
// Kalau sudah tidak dipakai, nanti boleh dihapus.

export const receiveShipmentSchema = confirmReceiveSchema;

export const updateStatusSchema = z.object({
  status: shipmentStatusSchema.refine(Boolean, {
    message: 'Status wajib diisi',
  }),
  notes: optionalNullableText,
});
