import z from 'zod';

const name = z.string().trim().min(1).max(100);
const field = z
  .object({
    key: z
      .string()
      .trim()
      .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/)
      .max(100)
      .refine(
        (value) => !/^(ba_number|signature_grid|creator_(signature|name)|verificator_\d+_(signature|name))$/.test(value),
        'Key adalah field sistem'
      ),
    label: name,
    type: z.enum(['string', 'number', 'date', 'select', 'textarea']),
    options: z.array(z.string().trim().min(1).max(100)).optional(),
    required: z.boolean(),
    default_source: z.enum(['today', 'user_location_city']).optional(),
  })
  .strict()
  .refine(
    (value) => !value.default_source ||
      (value.default_source === 'today' && value.type === 'date') ||
      (value.default_source === 'user_location_city' && value.type === 'string'),
    'Sumber nilai awal tidak sesuai dengan tipe field'
  )
  .refine(
    (value) =>
      value.type === 'select'
        ? Boolean(value.options?.length) &&
          new Set(value.options).size === value.options.length
        : value.options === undefined,
    'Opsi wajib unik dan hanya digunakan untuk field dropdown'
  );
const fields = z
  .array(field)
  .refine(
    (items) => new Set(items.map((item) => item.key)).size === items.length,
    'Key field tidak boleh duplikat'
  );
const id = z
  .union([z.string().regex(/^[1-9]\d*$/, 'ID tidak valid'), z.number().int().positive()])
  .transform(String)
  .refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid');
const status = z.enum(['draft', 'active', 'inactive']);
const numberPrefix = z.string().trim().min(4).max(80)
  .regex(/^BA\/[A-Z0-9.-]+(?:\/[A-Z0-9.-]+)*\/$/, 'Format prefix nomor BA tidak valid');

export const idParamsSchema = z.object({ id }).strict();

export const emptyQuerySchema = z.object({}).strict();
export const createTypeSchema = z
  .object({
    code: z.string().trim().min(1).max(50),
    name,
    number_prefix: numberPrefix,
    is_document_template: z.boolean().default(false),
    image_management_id: id.optional(),
    fields,
    status: status.optional(),
  })
  .strict()
  .refine(
    (value) => value.is_document_template === Boolean(value.image_management_id),
    'Template Word wajib diisi saat mode dokumen aktif'
  );
export const patchTypeSchema = z
  .object({
    code: z.string().trim().min(1).max(50),
    name,
    number_prefix: numberPrefix,
    is_document_template: z.boolean(),
    image_management_id: id,
    fields,
    status,
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');
