import z from 'zod';

export const listBaRecordsQuerySchema = z
  .object({ view: z.enum(['mine', 'verification']) })
  .strict();

export const baTypeIdParamsSchema = z
  .object({
    id: z
      .string()
      .regex(/^[1-9]\d*$/, 'ID tidak valid')
      .refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid'),
  })
  .strict();
