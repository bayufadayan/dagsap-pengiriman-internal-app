import z from 'zod';

const role = z.enum(['creator', 'verificator']);
const roles = z
  .array(role)
  .max(2)
  .refine((items) => new Set(items).size === items.length, 'Role tidak boleh duplikat');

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
export const userIdParamsSchema = z
  .object({ userId: z.string().trim().min(1).max(21) })
  .strict();
export const userRoleSchema = z
  .object({
    user_id: z.string().trim().min(1).max(21),
    role,
  })
  .strict();
export const replaceUserRolesSchema = z.object({ roles, expected_roles: roles }).strict();
