import z from 'zod';

const compactIdSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID tidak valid');

export const departDriverTripParamsSchema = z.object({
  id: compactIdSchema,
});

export const createManualPickupBodySchema = z
  .object({
    box_id: compactIdSchema,
    to_location_id: compactIdSchema,
  })
  .strict();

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

const multipartShipmentIdsSchema = z
  .string()
  .transform((value, context) => {
    try {
      return JSON.parse(value);
    } catch {
      context.addIssue({
        code: 'custom',
        message: 'shipment_ids harus berupa JSON array yang valid',
      });

      return z.NEVER;
    }
  })
  .pipe(
    z
      .array(compactIdSchema)
      .min(1, 'Minimal satu shipment harus dipilih')
      .max(100, 'Maksimal 100 shipment dalam satu proses')
      .refine((ids) => new Set(ids).size === ids.length, {
        message: 'Shipment tidak boleh duplikat',
      })
  );

export const arriveDriverTripBodySchema = z
  .object({
    shipment_ids: multipartShipmentIdsSchema,
    notes: z.string().trim().max(1000, 'Catatan maksimal 1000 karakter').nullish(),
  })
  .strict();

export const executivePickupExistingBodySchema = z
  .object({
    shipment_code: z
      .string()
      .trim()
      .min(1, 'Kode shipment wajib diisi')
      .max(80, 'Kode shipment maksimal 80 karakter'),
    to_location_id: compactIdSchema.optional(),
    new_location_name: z
      .string()
      .trim()
      .min(1, 'Nama lokasi baru wajib diisi')
      .max(150, 'Nama lokasi baru maksimal 150 karakter')
      .optional(),
    notes: z.string().trim().max(1000, 'Catatan maksimal 1000 karakter').nullish(),
  })
  .strict()
  .superRefine((value, context) => {
    const destinationCount =
      Number(Boolean(value.to_location_id)) + Number(Boolean(value.new_location_name));

    if (destinationCount !== 1) {
      context.addIssue({
        code: 'custom',
        message: 'Pilih tepat satu lokasi tujuan',
        path: ['to_location_id'],
      });
    }
  });
