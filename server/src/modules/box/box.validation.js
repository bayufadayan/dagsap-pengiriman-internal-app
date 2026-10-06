import z from 'zod';

import { booleanQuerySchema } from '#shared/utils/validation-helper';

export const getBoxShipmentsParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^\d{4}-[0-9a-f]{16}$/, 'ID box tidak valid'),
});

export const getBoxShipmentsQuerySchema = z.object({
  active_only: booleanQuerySchema.optional().default(true),
});
