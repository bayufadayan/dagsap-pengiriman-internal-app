import z from 'zod';

const id = z
  .union([
    z
      .string()
      .regex(/^[1-9]\d*$/, 'ID tidak valid')
      .transform(Number),
    z.number().int().positive(),
  ])
  .pipe(z.number().int().positive().max(2147483647));
const code = z.string().trim().min(1).max(50);
const name = z.string().trim().min(1).max(100);

export const idParamsSchema = z.object({ id }).strict();
export const emptyQuerySchema = z.object({}).strict();
export const createRoleSchema = z.object({ code, name }).strict();
export const roleSettingsSchema = z.object({
  code, name,
  section_ids: z.array(id).refine((items) => new Set(items).size === items.length, 'Section duplikat'),
  visible_role_ids: z.array(id).refine((items) => new Set(items).size === items.length, 'Role duplikat'),
  members: z.array(z.object({
    user_id: z.string().trim().min(1).max(21),
    area: z.enum(['all', 'barat', 'timur']),
  }).strict()).refine((items) => new Set(items.map((item) => item.user_id)).size === items.length, 'User duplikat'),
}).strict();
export const patchRoleSchema = z
  .object({ code, name })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');
export const replaceRoleUsersSchema = z
  .object({
    user_ids: z
      .array(z.string().trim().min(1).max(21))
      .refine(
        (values) => new Set(values).size === values.length,
        'User tidak boleh duplikat'
      ),
  })
  .strict();
