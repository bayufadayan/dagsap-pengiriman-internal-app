import z from 'zod';

const name = z.string().trim().min(1).max(100);
const field = z
  .object({
    key: z
      .string()
      .trim()
      .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
      .max(100)
      .refine((value) => value !== 'ba_number', 'ba_number adalah field sistem'),
    label: name,
    type: z.enum(['string', 'number', 'date', 'textarea']),
    required: z.boolean(),
  })
  .strict();
const fields = z
  .array(field)
  .refine(
    (items) => new Set(items.map((item) => item.key)).size === items.length,
    'Key field tidak boleh duplikat'
  );
const typeFields = {
  code: z.string().trim().min(1).max(50),
  name,
  template_url: z
    .url()
    .max(500)
    .refine(
      (value) =>
        URL.canParse(value) && ['http:', 'https:'].includes(new URL(value).protocol),
      'URL harus menggunakan HTTP atau HTTPS'
    ),
  fields,
  status: z.enum(['draft', 'active', 'inactive']),
};

export const idParamsSchema = z
  .object({
    id: z
      .union([
        z.string().regex(/^[1-9]\d*$/, 'ID tidak valid'),
        z.number().int().positive(),
      ])
      .transform(String)
      .refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid'),
  })
  .strict();

export const emptyQuerySchema = z.object({}).strict();
export const createTypeSchema = z
  .object({ ...typeFields, status: typeFields.status.optional() })
  .strict();
export const patchTypeSchema = z
  .object(typeFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');
