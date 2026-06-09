
import { z } from 'zod';
import { ITEM_TYPE, SHIPMENT_STATUS } from '#constants/enums.constants';

const nullableText = (max, message) =>
  z
    .union([
      z.string().trim().max(max, message),
      z.literal(''),
      z.null(),
      z.undefined(),
    ])
    .optional()
    .transform((value) => {
      if (value === '' || value === undefined) return null;
      return value;
    });

const shipmentStatusSchema = z.preprocess(
  (value) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }

    if (typeof value === 'string') {
      return value.toUpperCase().trim();
    }

    return value;
  },
  z
    .enum([...Object.values(SHIPMENT_STATUS)], {
      message: 'Status shipment tidak valid',
    })
    .optional()
);

const itemTypeSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') {
      return value.toUpperCase().trim();
    }

    return value;
  },
  z.enum([...Object.values(ITEM_TYPE)], {
    message: 'Tipe barang tidak valid',
  })
);

const imageUrlSchema = z.union([
  z.string().trim().url('URL gambar tidak valid'),
  z.string().trim().startsWith('/uploads/', 'Path gambar harus dari folder uploads'),
  z.literal(''),
  z.null(),
  z.undefined(),
]).optional().transform((value) => {
  if (value === '' || value === undefined) return null;
  return value;
});

const createShipmentItemSchema = z.object({
  item_name: z
    .string()
    .trim()
    .min(2, 'Nama barang minimal 2 karakter')
    .max(255, 'Nama barang maksimal 255 karakter'),

  item_type: itemTypeSchema,

  description: nullableText(
    500,
    'Deskripsi barang maksimal 500 karakter'
  ),

  img_item_url: imageUrlSchema,

  is_round_trip: z
    .boolean()
    .optional()
    .default(false),
}).strict();

const createShipmentRecipientSchema = z.object({
  recipient_user_id: z
    .string()
    .uuid('ID penerima tidak valid')
    .optional()
    .nullable(),

  name: z
    .string()
    .trim()
    .min(2, 'Nama penerima minimal 2 karakter')
    .max(150, 'Nama penerima maksimal 150 karakter')
    .optional(),

  notes: nullableText(
    500,
    'Catatan penerima maksimal 500 karakter'
  ),

  items: z
    .array(createShipmentItemSchema)
    .min(1, 'Minimal satu barang wajib diisi untuk setiap penerima'),
})
  .strict()
  .refine(
    (data) => Boolean(data.recipient_user_id || data.name),
    {
      message: 'Penerima wajib memiliki recipient_user_id atau name',
      path: ['recipient_user_id'],
    }
  );

const createShipmentRouteSchema = z
  .object({
    office_location_id: z
      .string()
      .uuid('Lokasi kantor tidak valid'),

    notes: nullableText(
      500,
      'Catatan destinasi maksimal 500 karakter'
    ),

    recipients: z
      .array(createShipmentRecipientSchema)
      .min(1, 'Minimal satu penerima wajib diisi untuk setiap destinasi'),
  })
  .strict();

export const createShipmentSchema = z.preprocess(
  (value) => {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      !value.routes &&
      value.destinations
    ) {
      return {
        ...value,
        routes: value.destinations,
      };
    }

    return value;
  },
  z
    .object({
      title: z
        .string()
        .trim()
        .min(3, 'Judul pengiriman minimal 3 karakter')
        .max(255, 'Judul pengiriman maksimal 255 karakter'),

      description: nullableText(
        1000,
        'Deskripsi pengiriman maksimal 1000 karakter'
      ),

      routes: z
        .array(createShipmentRouteSchema)
        .min(1, 'Minimal satu destinasi pengiriman wajib diisi'),
    })
    .strict()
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

    description: nullableText(
      500,
      'Deskripsi maksimal 500 karakter'
    ),

    status: shipmentStatusSchema,
  })
  .strict()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: 'Minimal satu field harus dikirim untuk diperbarui',
    }
  );

export const shipmentCodeParamSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Kode pengiriman tidak valid')
    .max(100, 'Kode pengiriman tidak valid'),
});


export const confirmReceiveParamSchema = z.object({
  recipientId: z
    .string()
    .uuid('ID penerima tidak valid'),
});

export const confirmReceiveSchema = z
  .object({
    notes: z
      .string()
      .trim()
      .max(500, 'Catatan penerimaan maksimal 500 karakter')
      .optional()
      .nullable()
      .transform((value) => {
        if (value === '' || value === undefined || value === null) return null;
        return value;
      }),
  })
  .strict();

export const assignDriverSchema = z
  .object({
    driver_user_id: z
      .string({
        required_error: 'Driver wajib dipilih',
      })
      .uuid('ID driver tidak valid'),
  })
  .strict();

export const cancelShipmentSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .max(500, 'Alasan pembatalan maksimal 500 karakter')
      .optional()
      .nullable()
      .transform((value) => {
        if (value === '' || value === undefined) return null;
        return value;
      }),
  })
  .strict();

