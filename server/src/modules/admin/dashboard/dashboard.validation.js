import z from 'zod';

const locationId = z.string().regex(/^\d{4}-[0-9a-f]{16}$/, 'ID lokasi tidak valid');

export const dashboardQuery = z.object({
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  location_id: locationId.optional(),
}).strict().superRefine((value, context) => {
  if (value.from && value.to && value.from > value.to) {
    context.addIssue({ code: 'custom', path: ['to'], message: 'Tanggal akhir harus sama atau setelah tanggal awal' });
  }
  if (value.from && value.to) {
    const span = (Date.parse(value.to) - Date.parse(value.from)) / 86400000;
    if (span > 89) {
      context.addIssue({ code: 'custom', path: ['to'], message: 'Maksimal rentang 90 hari' });
    }
  }
});
