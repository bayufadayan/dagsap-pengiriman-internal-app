import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email({ error: 'Email wajib diisi dengan format yang valid' }),
  password: z.string({ error: 'Password wajib diisi' }).min(1, 'Password tidak boleh kosong'),
});
