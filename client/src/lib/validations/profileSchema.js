import { z } from "zod";

export const updateProfileSchema = z.object({
  fullname: z.string().min(3, "Nama lengkap minimal 3 karakter."),
  phone: z.string().min(8, "Nomor telepon minimal 8 karakter."),
});
