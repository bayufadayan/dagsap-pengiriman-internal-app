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
const isActive = z.boolean();

export const idParamsSchema = z.object({ id }).strict();
export const emptyQuerySchema = z.object({}).strict();
export const createBarTypeSchema = z
  .object({ code, name, is_active: isActive.optional() })
  .strict();
export const patchBarTypeSchema = z
  .object({ code, name, is_active: isActive })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');
