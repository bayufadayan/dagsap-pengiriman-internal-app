import z from 'zod';

const id = z.coerce.number().int().positive().max(2147483647);
const userId = z.string().trim().min(1).max(21);
const date = z.iso.date();
const text = z.string().max(65535).nullable();
const section = z
  .object({ id, report: text.optional(), recommendation: text.optional() })
  .strict();

export const idParamsSchema = z.object({ id }).strict();
export const sectionParamsSchema = z.object({ id, sectionId: id }).strict();
export const attachmentParamsSchema = z.object({
  id,
  sectionId: id,
  attachmentId: z.string().regex(/^[1-9]\d{0,19}$/, 'ID lampiran tidak valid'),
}).strict();
export const createRecordSchema = z
  .object({
    type_id: id,
    location_id: userId.nullable().optional(),
    start_visit_date: date.nullable().optional(),
    end_visit_date: date.nullable().optional(),
  })
  .strict();
export const updateRecordSchema = z
  .object({
    location_id: userId.nullable().optional(),
    start_visit_date: date.nullable().optional(),
    end_visit_date: date.nullable().optional(),
    sections: z
      .array(section)
      .refine(
        (items) => new Set(items.map((item) => item.id)).size === items.length,
        'Section duplikat'
      )
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');
export const responseSchema = z.object({ response: text }).strict();
export const reviewSchema = z
  .object({ review: z.string().trim().min(1).max(65535) })
  .strict();
export const listRecordsSchema = z
  .object({
    view: z.enum(['mine', 'responses', 'reviews', 'history', 'monitoring']),
    location_id: userId.optional(),
  })
  .strict()
  .refine((data) => data.view !== 'history' || data.location_id, 'Lokasi wajib dipilih');
