import z from 'zod';

export const listBaRecordsQuerySchema = z
  .object({ view: z.enum(['mine', 'verification']) })
  .strict();

export const createBaRecordSchema = z
  .object({
    ba_type_id: z
      .union([z.string().regex(/^[1-9]\d*$/), z.number().int().positive()])
      .transform(String)
      .refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid'),
    ba_number: z.string().trim().max(100).optional(),
    field_values: z.record(z.string(), z.union([z.string(), z.number(), z.null()])),
  })
  .strict();

export const baTypeIdParamsSchema = z
  .object({
    id: z
      .string()
      .regex(/^[1-9]\d*$/, 'ID tidak valid')
      .refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid'),
  })
  .strict();
