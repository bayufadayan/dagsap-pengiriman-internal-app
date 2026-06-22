import { Alert, Form } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";

import { MyInputField } from "@/components/ui/MyInputField";
import { MyButton } from "@/components/ui/MyButton";

import applyZodErrors from "@/utils/applyZodError";
import { useResetPasswordMutation } from "../hooks/useAuthMutations";
import { resetPasswordSchema } from "@/lib/validators/authValidators";
import { getApiErrorMessage, getApiSuccessMessage } from "@/utils/apiErrorMessage";

export default function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const resetPasswordMutation = useResetPasswordMutation();

  async function onSubmit(values) {
    resetPasswordMutation.reset();
    clearErrors();

    if (!token) {
      setError("newPassword", {
        type: "manual",
        message: "Token reset password tidak ditemukan.",
      });

      return;
    }

    const validation = resetPasswordSchema.safeParse(values);

    if (!validation.success) {
      applyZodErrors(validation.error, setError);
      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        token,
        newPassword: validation.data.newPassword,
      });
    } catch {
      // Error ditampilkan dari mutation state
    }
  }

  const apiErrorMessage = resetPasswordMutation.error
    ? getApiErrorMessage(resetPasswordMutation.error, "Gagal mereset kata sandi.")
    : null;

  const successMessage = resetPasswordMutation.data
    ? getApiSuccessMessage(
        resetPasswordMutation.data,
        "Password berhasil direset. Silakan login kembali.",
      )
    : null;

  return (
    <Form className="d-flex flex-column gap-3" onSubmit={handleSubmit(onSubmit)}>
      {apiErrorMessage && (
        <Alert variant="danger" className="small rounded-3 mb-0">
          {apiErrorMessage}
        </Alert>
      )}

      {successMessage && (
        <Alert variant="success" className="small rounded-3 mb-0">
          {successMessage}
        </Alert>
      )}

      {!token && (
        <Alert variant="warning" className="small rounded-3 mb-0">
          Token reset password tidak ditemukan atau link tidak valid.
        </Alert>
      )}

      <div>
        <Controller
          name="newPassword"
          control={control}
          render={({ field }) => (
            <MyInputField
              id="new-password"
              name={field.name}
              label="Kata sandi baru"
              placeholder="Masukkan kata sandi baru"
              type="password"
              value={field.value}
              onChange={(event) => {
                field.onChange(event);
                resetPasswordMutation.reset();
              }}
              disabled={resetPasswordMutation.isPending || !token}
              autoComplete="new-password"
            />
          )}
        />

        {errors.newPassword?.message && (
          <div className="small text-danger mt-1">{errors.newPassword.message}</div>
        )}
      </div>

      <div>
        <Controller
          name="confirmPassword"
          control={control}
          render={({ field }) => (
            <MyInputField
              id="confirm-password"
              name={field.name}
              label="Ulangi kata sandi"
              placeholder="Ulangi kata sandi"
              type="password"
              value={field.value}
              onChange={(event) => {
                field.onChange(event);
                resetPasswordMutation.reset();
              }}
              disabled={resetPasswordMutation.isPending || !token}
              autoComplete="new-password"
            />
          )}
        />

        {errors.confirmPassword?.message && (
          <div className="small text-danger mt-1">{errors.confirmPassword.message}</div>
        )}
      </div>

      <MyButton type="submit" disabled={resetPasswordMutation.isPending || !token}>
        {resetPasswordMutation.isPending ? "Menyimpan..." : "Simpan Kata Sandi"}
      </MyButton>

      <p className="small mb-0 mt-3">
        Minimal 8 karakter, kombinasi
        <br />
        huruf dan angka lebih disarankan.
      </p>
    </Form>
  );
}
