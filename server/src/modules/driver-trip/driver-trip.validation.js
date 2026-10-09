import z from 'zod';

const compactIdSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID tidak valid');

export const departDriverTripParamsSchema = z.object({
  id: compactIdSchema,
});

export const departDriverTripBodySchema = z
  .object({
    shipment_ids: z
      .array(compactIdSchema)
      .min(1, 'Minimal satu shipment harus dipilih')
      .max(100, 'Maksimal 100 shipment dalam satu proses')
      .refine((ids) => new Set(ids).size === ids.length, {
        message: 'Shipment tidak boleh duplikat',
      }),
  })
  .strict();
