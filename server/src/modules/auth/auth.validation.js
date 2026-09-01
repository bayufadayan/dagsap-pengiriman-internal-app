import z from 'zod';

export const loginSchema = z.object({
  identifier: z
    .string({ required_error: 'Email atau ID Pegawai wajib diisi' })
    .min(1, 'Email atau ID Pegawai tidak boleh kosong'),
  password: z
    .string({ required_error: 'Password wajid diisi' })
    .min(1, 'Password tidak boleh kosong'),
});
