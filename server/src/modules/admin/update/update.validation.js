import z from 'zod';

import {
  baseVersionSchema,
  publicationDateSchema,
  updateContentSchema,
  updateListQueryShape,
} from '#modules/update/update.validation';

const targetLocationsSchema = z
  .array(z.string().trim().min(1).max(21))
  .min(1)
  .refine((ids) => new Set(ids).size === ids.length, 'Lokasi tidak boleh duplikat')
  .nullable();

export const listAdminUpdatesQuerySchema = z
  .object({
    ...updateListQueryShape,
    status: z.enum(['draft', 'scheduled', 'published', 'withdrawn']).optional(),
    base_version: baseVersionSchema.optional(),
  })
  .strict();

export const createUpdateBodySchema = z
  .object({
    mode: z.enum(['new', 'existing']),
    base_version: baseVersionSchema,
    title: z.string().trim().min(1).max(200),
    content: updateContentSchema,
    target_location_ids: targetLocationsSchema.optional(),
    modal_expires_at: publicationDateSchema.nullable().optional(),
  })
  .strict();

export const patchUpdateBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    content: updateContentSchema.optional(),
    publish_at: publicationDateSchema.nullable().optional(),
    target_location_ids: targetLocationsSchema.optional(),
    modal_expires_at: publicationDateSchema.nullable().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah');

export const publishUpdateBodySchema = z
  .object({
    publish_at: publicationDateSchema.nullable().optional(),
  })
  .strict()
  .default({});

export const emptyUpdateBodySchema = z.object({}).strict().default({});
