import z from 'zod';

const id = z
  .union([z.string().regex(/^[1-9]\d*$/, 'ID tidak valid'), z.number().int().positive()])
  .transform(String)
  .refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid');
const name = z.string().trim().min(1).max(100);
const role = z.enum(['creator', 'verificator']);
const status = z.enum(['draft', 'active', 'inactive']);
const steps = z
  .array(
    z
      .object({
        sequence: z.number().int().positive(),
        label: name,
        role,
        position: z.string().trim().max(100).optional().default(''),
        can_request_revision: z.boolean().optional(),
        can_reject: z.boolean().optional(),
      })
      .strict()
  )
  .min(1)
  .refine(
    (items) => new Set(items.map((item) => item.sequence)).size === items.length,
    'Sequence tidak boleh duplikat'
  );

export const idParamsSchema = z.object({ id }).strict();
export const flowQuerySchema = z.object({ type_id: id.optional() }).strict();
export const createFlowSchema = z
  .object({ ba_type_id: id, name, steps, status: status.optional() })
  .strict();
export const patchFlowSchema = z
  .object({ name, status, steps })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');
