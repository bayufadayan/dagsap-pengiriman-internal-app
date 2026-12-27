import z from 'zod';

const address = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const addresses = z.array(address).max(50).transform((values) => [...new Set(values)]);

export const recordEmailSchema = z.object({
  recipients: addresses.refine((values) => values.length > 0, 'Penerima wajib diisi'),
  cc_recipients: addresses.optional().default([]),
  subject: z.string().trim().min(1).max(255).refine((value) => !/[\r\n]/.test(value), 'Subjek tidak valid'),
  body_text: z.string().trim().min(1).max(200000),
}).strict().transform((data) => ({
  ...data,
  cc_recipients: data.cc_recipients.filter((email) => !data.recipients.includes(email)),
})).refine((data) => data.recipients.length + data.cc_recipients.length <= 50,
  'Maksimal 50 penerima termasuk CC');
