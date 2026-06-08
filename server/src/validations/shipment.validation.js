import { SHIPMENT_STATUS } from '#constants/enums.constants';
import { z } from 'zod';

const shipmentStatusSchema = z.preprocess(
  (value) => {
    if (!value) return undefined;
    if (typeof value === 'string') return value.toUpperCase().trim();
    return value;
  },
  z.enum([...Object.values(SHIPMENT_STATUS)], { message: 'Status shipment tidak valid', }).optional()
);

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

export const updateShipmentByIdSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Judul minimal 3 karakter')
      .max(255, 'Judul maksimal 255 karakter')
      .optional(),
    description: z
      .string()
      .trim()
      .max(500, 'Deskripsi maksimal 500 karakter')
      .optional()
      .nullable(),
    status: shipmentStatusSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Minimal satu field harus dikirim untuk diperbarui',
  });