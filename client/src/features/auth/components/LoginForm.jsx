import { Alert, Form } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { MyInputField } from "@/components/ui/MyInputField";
import MyTextLink from "@/components/ui/MyTextLink";
import { MyButton } from "@/components/ui/MyButton";

import { getRedirectPathByRole } from "@/utils/roleRedirectPath";
import { getApiErrorMessage } from "@/utils/apiErrorMessage";
import { loginSchema } from "@/lib/validators/authValidators";
import applyZodErrors from "@/utils/applyZodError";
import { useLoginMutation } from "../hooks/useAuthMutations";

export default function LoginForm() {
  const navigate = useNavigate();
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const loginMutation = useLoginMutation();

  async function onSubmit(values) {
    loginMutation.reset();
    clearErrors();

    const validation = loginSchema.safeParse(values);

    if (!validation.success) {
      applyZodErrors(validation.error, setError);
      return;
    }

    try {
      const response = await loginMutation.mutateAsync(validation.data);
      const user = response?.data?.user;

      const redirectPath = getRedirectPathByRole(user?.role);

      navigate(redirectPath, { replace: true });
    } catch {
      // Error sudah ditampilkan lewat loginMutation.error
    }
  }

  const apiErrorMessage = loginMutation.error
    ? getApiErrorMessage(loginMutation.error, "Login gagal. Silakan cek email dan kata sandi.")
    : null;

  return (
    <Form className="d-flex flex-column gap-3" onSubmit={handleSubmit(onSubmit)}>
      {apiErrorMessage && (
        <Alert variant="danger" className="small rounded-3 mb-0">
          {apiErrorMessage}
        </Alert>
      )}

      <div>
        <Controller
          name="identifier"
          control={control}
          render={({ field }) => (
            <MyInputField
              id="identifier"
              name={field.name}
              label="Email atau ID Karyawan"
              placeholder="Email atau ID Karyawan"
              type="text"
              value={field.value}
              onChange={(event) => {
                field.onChange(event);
                loginMutation.reset();
              }}
              disabled={loginMutation.isPending}
              autoComplete="ID"
            />
          )}
        />

        {errors.identifier?.message && (
          <div className="small text-danger mt-1">{errors.identifier.message}</div>
        )}
      </div>

      <div>
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <MyInputField
              id="password"
              name={field.name}
              label="Kata sandi"
              placeholder="Kata sandi"
              type="password"
              value={field.value}
              onChange={(event) => {
                field.onChange(event);
                loginMutation.reset();
              }}
              disabled={loginMutation.isPending}
              autoComplete="current-password"
            />
          )}
        />

        {errors.password?.message && (
          <div className="small text-danger mt-1">{errors.password.message}</div>
        )}
      </div>

      <MyTextLink
        to="/forgot-password"
        className="text-decoration-underline align-self-end d-none"
        style={{ textUnderlineOffset: "3px" }}
      >
        Lupa kata sandi
      </MyTextLink>

      <MyButton type="submit" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? "Memproses..." : "Masuk"}
      </MyButton>
    </Form>
  );
}
