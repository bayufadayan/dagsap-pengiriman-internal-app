import { Alert, Form } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";

import { MyInputField } from "@/components/ui/MyInputField";
import { MyButton } from "@/components/ui/MyButton";

import applyZodErrors from "@/utils/applyZodError";
import { useForgotPasswordMutation } from "../hooks/useAuthMutations";
import { forgotPasswordSchema } from "@/lib/validators/authValidators";
import { getApiErrorMessage, getApiSuccessMessage } from "@/utils/apiErrorMessage";

export default function ForgotPasswordForm() {
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
    },
  });

  const forgotPasswordMutation = useForgotPasswordMutation();

  async function onSubmit(values) {
    forgotPasswordMutation.reset();
    clearErrors();

    const validation = forgotPasswordSchema.safeParse(values);

    if (!validation.success) {
      applyZodErrors(validation.error, setError);
      return;
    }

    try {
      await forgotPasswordMutation.mutateAsync(validation.data);
    } catch {
      // Error ditampilkan dari mutation state
    }
  }

  const apiErrorMessage = forgotPasswordMutation.error
    ? getApiErrorMessage(forgotPasswordMutation.error, "Gagal mengirim instruksi reset password.")
    : null;

  const successMessage = forgotPasswordMutation.data
    ? getApiSuccessMessage(
        forgotPasswordMutation.data,
        "Instruksi reset password telah dikirim ke email Anda.",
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

      <div>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <MyInputField
              id="forgot-email"
              name={field.name}
              label="Email"
              placeholder="Email"
              type="email"
              value={field.value}
              onChange={(event) => {
                field.onChange(event);
                forgotPasswordMutation.reset();
              }}
              disabled={forgotPasswordMutation.isPending}
              autoComplete="email"
            />
          )}
        />

        {errors.email?.message && (
          <div className="small text-danger mt-1">{errors.email.message}</div>
        )}
      </div>

      <MyButton type="submit" disabled={forgotPasswordMutation.isPending}>
        {forgotPasswordMutation.isPending ? "Mengirim..." : "Kirim Tautan Reset"}
      </MyButton>
    </Form>
  );
}
