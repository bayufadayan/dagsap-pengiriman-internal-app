import { z } from 'zod';

export const publicTrackingParamSchema = z.object({
  shipmentCode: z
    .string()
    .trim()
    .min(2, 'Kode shipment minimal 2 karakter')
    .max(80, 'Kode shipment maksimal 80 karakter')
    .regex(
      /^[a-zA-Z0-9-]+$/,
      'Kode shipment hanya boleh berisi huruf, angka, dan tanda hubung'
    )
    .transform((value) => value.toUpperCase()),
});
