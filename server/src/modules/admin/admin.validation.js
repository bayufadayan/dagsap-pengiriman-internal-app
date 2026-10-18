import z from 'zod';

export const getAdminAuditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(100).optional(),
  action: z.string().trim().max(100).optional(),
  entity_type: z.string().trim().max(60).optional(),
  actor_user_id: z.string().trim().max(21).optional(),
  on_behalf_of_user_id: z.string().trim().max(21).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
}).refine(
  (query) => !query.from || !query.to || query.from <= query.to,
  { message: 'Tanggal awal tidak boleh melewati tanggal akhir', path: ['to'] }
);

export const getAdminAuditLogParamsSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, 'ID aktivitas tidak valid').max(20),
});
