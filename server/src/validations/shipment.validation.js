import { z } from 'zod';

export const createShipmentSchema = z.object({
  title: z.string().min(3, 'Judul wajib diisi (min 3 karakter)'),
  desciption: z.string().optional(),
  is_round_trip: z.boolean().default(false),

  items: z
    .array(
      z.object({
        item_name: z.string().min(1, 'Nama barang wajib diisi'),
        item_code: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .min(1, 'Minimal harus ada 1 barang dikirim'),

  routes: z
    .array(
      z.object({
        recipient_user_id: z.uuid('ID Penerima tidak valid').optional(),
        route_type: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .min(1, 'Minimal harus ada 1 rute tujuan'),
});
