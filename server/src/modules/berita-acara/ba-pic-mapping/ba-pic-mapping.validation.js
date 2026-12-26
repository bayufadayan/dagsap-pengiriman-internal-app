import z from 'zod';

const id = z
  .union([z.string().regex(/^[1-9]\d*$/, 'ID tidak valid'), z.number().int().positive()])
  .transform(String)
  .refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid');
const name = z.string().trim().min(1).max(100);
const status = z.enum(['draft', 'active', 'inactive']);
const mappingSteps = z
  .array(
    z
      .object({
        ba_approval_flow_step_id: id,
        user_id: z.string().trim().min(1).max(21),
      })
      .strict()
  )
  .refine(
    (items) =>
      new Set(items.map((item) => item.ba_approval_flow_step_id)).size === items.length,
    'Step tidak boleh duplikat'
  );

export const idParamsSchema = z.object({ id }).strict();
export const mappingQuerySchema = z.object({ flow_id: id.optional() }).strict();
export const createMappingSchema = z
  .object({ ba_approval_flow_id: id, name, status: status.optional(), steps: mappingSteps })
  .strict();
export const patchMappingSchema = z
  .object({
    name,
    status,
    steps: mappingSteps,
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');
