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

export const userIdParamsSchema = z
  .object({ userId: z.string().trim().min(1).max(21) })
  .strict();
export const emptyQuerySchema = z.object({}).strict();
export const replaceUserRolesSchema = z
  .object({
    bar_role_ids: z
      .array(id)
      .refine(
        (values) => new Set(values).size === values.length,
        'Role tidak boleh duplikat'
      ),
  })
  .strict();
