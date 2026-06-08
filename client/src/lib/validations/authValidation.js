import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().min(1, "Email atau employee ID wajib diisi"),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Format email tidak valid."),
});

export const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(6, "Kata sandi minimal 6 karakter."),
    confirmPassword: z.string().min(6, "Konfirmasi kata sandi minimal 6 karakter."),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["confirmPassword"],
  });

export function applyZodErrors(error, setError) {
  error.issues.forEach((issue) => {
    const fieldName = issue.path?.[0];

    if (!fieldName) return;

    setError(fieldName, {
      type: "manual",
      message: issue.message,
    });
  });
}
