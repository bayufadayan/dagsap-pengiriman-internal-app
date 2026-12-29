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
const mapping = z
  .object({
    section_id: id,
    response_role_id: id.nullable().optional(),
    sort_order: z.number().int().positive().max(2147483647),
  })
  .strict();
const mappings = z
  .array(mapping)
  .refine(
    (items) => new Set(items.map((item) => item.section_id)).size === items.length,
    'Section tidak boleh duplikat'
  )
  .refine(
    (items) => new Set(items.map((item) => item.sort_order)).size === items.length,
    'Urutan section tidak boleh duplikat'
  );
const typeMappings = z
  .array(
    z
      .object({
        type_id: id,
        response_role_id: id.nullable().optional(),
        sort_order: z.number().int().positive().max(2147483647),
      })
      .strict()
  )
  .refine(
    (items) => new Set(items.map((item) => item.type_id)).size === items.length,
    'Type tidak boleh duplikat'
  );

export const typeIdParamsSchema = z.object({ id }).strict();
export const sectionIdParamsSchema = z.object({ id }).strict();
export const emptyQuerySchema = z.object({}).strict();
export const replaceTypeSectionsSchema = z.object({ sections: mappings }).strict();
export const replaceSectionTypesSchema = z.object({ types: typeMappings }).strict();
