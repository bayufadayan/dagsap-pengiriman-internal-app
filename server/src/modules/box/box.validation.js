import z from 'zod';

import { booleanQuerySchema } from '#shared/utils/validation-helper';

export const getBoxShipmentsParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID box tidak valid'),
});

export const getBoxShipmentsQuerySchema = z.object({
  active_only: booleanQuerySchema.optional().default(true),
});

export const createBoxBodySchema = z
  .object({
    name: z
      .string({ required_error: 'Nama box wajib diisi' })
      .trim()
      .min(1, 'Nama box tidak boleh kosong')
      .max(120, 'Nama box maksimal 120 karakter'),

    destination_location_id: z
      .string({ required_error: 'Lokasi tujuan wajib dipilih' })
      .trim()
      .length(21, 'ID lokasi tujuan tidak valid'),
  })
  .strict();

  