import z from 'zod';

export const recordEmailSchema = z.object({
  recipients: z.array(z.string().trim().email().max(254).transform((value) => value.toLowerCase()))
    .min(1).max(50).transform((values) => [...new Set(values)]),
  subject: z.string().trim().min(1).max(255).refine((value) => !/[\r\n]/.test(value), 'Subjek tidak valid'),
  body_text: z.string().trim().min(1).max(200000),
}).strict();
