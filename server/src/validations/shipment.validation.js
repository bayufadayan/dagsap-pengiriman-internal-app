import { z } from 'zod';

const optionalText = z.string().trim().optional().default('');

const booleanFromFormData = z.preprocess((value) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}, z.boolean().default(false));

const itemTypeSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') return value.toLowerCase();
    return value;
  },
  z.enum(['document', 'package'], {
    error: 'Tipe barang harus document atau package',
  })
);

const shipmentStatusSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') return value.toUpperCase();
    return value;
  },
  z
    .enum([
      'PENDING',
      'DRIVER_ASSIGNED',
      'IN_TRANSIT',
      'PARTIAL_DELIVERED',
      'COMPLETED',
      'CANCELLED',
      'DELAYED',
      'FAILED',
    ])
    .optional()
);

export const createShipmentSchema = z.object({
  title: z.string().trim().min(3, 'Judul wajib diisi (min 3 karakter)'),

  description: optionalText,

  is_round_trip: booleanFromFormData,

  routes: z
    .array(
      z.object({
        recipient_user_id: z.string().uuid('ID penerima tidak valid'),
        office_location_id: z.string().uuid('ID lokasi tidak valid'),
        notes: optionalText,
      })
    )
    .min(1, 'Minimal harus ada 1 rute tujuan'),

  items: z
    .array(
      z.object({
        item_name: z.string().trim().min(1, 'Nama barang wajib diisi'),
        item_type: itemTypeSchema.default('package'),
        description: optionalText,
      })
    )
    .min(1, 'Minimal harus ada 1 barang dikirim'),
});

export const getShipmentsQuerySchema = z.object({
  status: shipmentStatusSchema,

  q: z.string().trim().optional().default(''),

  page: z.coerce.number().int().min(1).optional().default(1),

  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export const assignDriverSchema = z.object({
  driver_user_id: z.string().uuid('ID Driver tidak valid'),
});

export const updateStatusSchema = z.object({
  status: z.string().min(1, 'Status wajib diisi'),
  notes: optionalText,
});

export const receiveShipmentSchema = z.object({
  notes: optionalText,
});
