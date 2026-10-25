import z from 'zod';

import {
  historyDateRangeError,
  historyPageSchema,
  historyQueryShape,
  validateHistoryDateRange,
} from '#shared/utils/history-query';
import { booleanQuerySchema } from '#shared/utils/validation-helper';

export const getBoxHistoryQuerySchema = z
  .object({
    ...historyQueryShape,
    outgoing_page: historyPageSchema,
    incoming_page: historyPageSchema,
  })
  .strict()
  .refine(validateHistoryDateRange, historyDateRangeError);

// --------- QUERY SCHEMA ---------
export const getBoxShipmentsQuerySchema = z.object({
  active_only: booleanQuerySchema.optional().default(true),
});

// --------- PARAMS SCHEMA ---------
export const getBoxShipmentsParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID box tidak valid'),
});

export const updateBoxDetailsParamsSchema = z.object({
  id: z.string().trim().length(21, 'ID box tidak valid'),
});

export const boxIdParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID box tidak valid'),
});

// --------- BODY SCHEMA ---------
export const createBoxBodySchema = z
  .object({
    name: z.string().trim().min(1).max(120).nullable().optional(),
    destination_location_id: z
      .string()
      .trim()
      .length(21, 'ID lokasi tujuan tidak valid')
      .nullable()
      .optional(),
  })
  .strict();

export const updateBoxDetailsBodySchema = z
  .object({
    name: z.string().trim().min(1).max(120).nullable().optional(),
    destination_location_id: z
      .string()
      .trim()
      .length(21, 'ID lokasi tujuan tidak valid')
      .nullable()
      .optional(),
  })
  .strict()
  .refine(
    (data) => {
      const hasName = data.name !== undefined;
      const hasDestination = data.destination_location_id !== undefined;

      return hasName || hasDestination;
    },
    {
      message: 'Minimal satu data box harus diubah',
    }
  );

export const addShipmentsToBoxBodySchema = z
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
      .refine(
        (ids) => {
          const uniqueIds = new Set(ids);
          const hasNoDuplicates = uniqueIds.size === ids.length;

          return hasNoDuplicates;
        },
        {
          message: 'Shipment tidak boleh duplikat',
        }
      ),
  })
  .strict();

export const removeShipmentsFromBoxBodySchema = z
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
      .refine(
        (ids) => {
          const uniqueIds = new Set(ids);
          const hasNoDuplicates = uniqueIds.size === ids.length;

          return hasNoDuplicates;
        },
        {
          message: 'Shipment tidak boleh duplikat',
        }
      ),
  })
  .strict();

export const assignDriverToBoxBodySchema = z
  .object({
    driver_id: z
      .string()
      .trim()
      .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID driver tidak valid'),
    kenek_id: z
      .string()
      .trim()
      .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID kenek tidak valid')
      .nullable()
      .optional(),
    to_location_id: z
      .string()
      .trim()
      .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID lokasi tujuan tidak valid'),
  })
  .strict()
  .refine((data) => !data.kenek_id || data.kenek_id !== data.driver_id, {
    message: 'Driver dan kenek tidak boleh orang yang sama',
    path: ['kenek_id'],
  });

export const unloadBoxShipmentsBodySchema = z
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
      .refine(
        (ids) => {
          const uniqueIds = new Set(ids);
          const hasNoDuplicates = uniqueIds.size === ids.length;

          return hasNoDuplicates;
        },
        {
          message: 'Shipment tidak boleh duplikat',
        }
      ),
  })
  .strict();

export const forwardBoxShipmentsBodySchema = z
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
      .refine(
        (ids) => {
          const uniqueIds = new Set(ids);
          const hasNoDuplicates = uniqueIds.size === ids.length;

          return hasNoDuplicates;
        },
        {
          message: 'Shipment tidak boleh duplikat',
        }
      ),

    target_box_id: z
      .string()
      .trim()
      .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID box tujuan tidak valid'),
  })
  .strict();

export const entrustBoxShipmentsBodySchema = z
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
      .refine((ids) => new Set(ids).size === ids.length, 'Shipment tidak boleh duplikat'),

    courier_id: z
      .string()
      .trim()
      .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID kurir tidak valid'),
  })
  .strict();
