import z from 'zod';

import {
  historyDateRangeError,
  historyPageSchema,
  historyQueryShape,
  validateHistoryDateRange,
} from '#shared/utils/history-query';

export const getCourierHistoryQuerySchema = z
  .object({
    ...historyQueryShape,
    page: historyPageSchema,
  })
  .strict()
  .refine(validateHistoryDateRange, historyDateRangeError);

export const courierShipmentParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID shipment tidak valid'),
});

export const deliverCourierShipmentBodySchema = z
  .object({
    notes: z.string().trim().max(1000, 'Catatan maksimal 1000 karakter').nullish(),
  })
  .strict();

export const manualTakeCourierShipmentsBodySchema = z
  .object({
    shipment_ids: z
      .array(
        z
          .string()
          .trim()
          .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID shipment tidak valid')
      )
      .min(1, 'Minimal satu shipment harus dipilih')
      .max(100, 'Maksimal 100 shipment dalam satu proses')
      .refine((ids) => new Set(ids).size === ids.length, {
        message: 'Shipment tidak boleh duplikat',
      }),
  })
  .strict();
