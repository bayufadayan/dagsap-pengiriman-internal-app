import z from 'zod';

import { ROLE } from '#shared/constants/enum.constants';

export const baseVersionSchema = z
  .string()
  .regex(
    /^\d{4}\.(0[1-9]|1[0-2])$/,
    'Versi utama harus berformat YYYY.MM dengan bulan 01 sampai 12'
  );

const contentBlockSchema = z
  .object({
    summary: z.string().trim().min(1).max(500),
    markdown: z
      .string()
      .min(1)
      .max(20000)
      .refine((value) => value.trim().length > 0, 'Markdown tidak boleh kosong'),
  })
  .strict();

export const updateContentSchema = z
  .object({
    target_roles: z
      .array(z.enum(['all', ...Object.values(ROLE)]))
      .min(1)
      .max(5)
      .refine(
        (roles) => new Set(roles).size === roles.length,
        'Target role tidak boleh duplikat'
      )
      .refine(
        (roles) => !roles.includes('all') || roles.length === 1,
        'Role all tidak boleh dicampur dengan role lain'
      ),
    general: contentBlockSchema.optional(),
    user: contentBlockSchema.optional(),
    pic: contentBlockSchema.optional(),
    driver: contentBlockSchema.optional(),
    courier: contentBlockSchema.optional(),
    super_admin: contentBlockSchema.optional(),
  })
  .strict()
  .superRefine((content, context) => {
    const targets = content.target_roles.includes('all')
      ? Object.values(ROLE)
      : content.target_roles;
    for (const role of targets) {
      if (!content.general && !content[role]) {
        context.addIssue({
          code: 'custom',
          path: [role],
          message: `Konten umum atau konten ${role} wajib tersedia`,
        });
      }
    }
  });

export const publicationDateSchema = z.iso
  .datetime({ offset: true, local: true })
  .transform(
    (value) => new Date(/(Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}+07:00`)
  );

export const updateIdParamsSchema = z
  .object({
    id: z.string().regex(/^\d{4}-[0-9a-f]{16}$/, 'ID pembaruan tidak valid'),
  })
  .strict();

export const updateListQueryShape = {
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  q: z.string().trim().max(120).default(''),
};

export const listUpdatesQuerySchema = z.object(updateListQueryShape).strict();
export const emptyUpdateQuerySchema = z.object({}).strict();
