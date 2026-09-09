import { useState } from "react";
import { Alert, Form } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { CircleHelp, TriangleAlert, Lock, User } from "lucide-react";

import TextField from "@/components/ui/TextField";
// eslint-disable-next-line no-unused-vars
import MyTextLink from "@/components/ui/MyTextLink";
import MyButton from "@/components/ui/MyButton";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

import { getRedirectPathByRole } from "@/utils/roleRedirectPath";
import { getApiErrorMessage } from "@/utils/apiErrorMessage";
import { loginSchema } from "@/lib/validators/authValidators";
import applyZodErrors from "@/utils/applyZodError";
import { useLoginMutation } from "../hooks/useAuthMutations";

export default function LoginForm() {
  const navigate = useNavigate();
  const [saveCredentials, setSaveCredentials] = useState(true);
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

      if (
        saveCredentials &&
        window.isSecureContext &&
        "PasswordCredential" in window &&
        navigator.credentials?.store
      ) {
        try {
          const credential = new window.PasswordCredential({
            id: validation.data.identifier,
            password: validation.data.password,
            origin: window.location.origin,
          });

          await navigator.credentials.store(credential);
        } catch {
          // Password manager browser tidak boleh menggagalkan proses login.
        }
      }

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
        <Alert variant="danger" className="small rounded-3 mb-0 d-flex align-items-center gap-2">
          <TriangleAlert size={16} />
          <span>{apiErrorMessage}</span>
        </Alert>
      )}

      <div>
        <Controller
          name="identifier"
          control={control}
          render={({ field }) => (
            <TextField
              id="identifier"
              name={field.name}
              label="ID Karyawan"
              placeholder="Masukan ID Karyawan Anda"
              type="text"
              className={`${errors.identifier?.message || apiErrorMessage ? "is-invalid" : ""}`}
              icon={<User size={16} className="me-1 flex-shrink-0" />}
              value={field.value}
              onChange={(event) => {
                field.onChange(event);
                loginMutation.reset();
              }}
              disabled={loginMutation.isPending}
              autoComplete="username"
            />
          )}
        />

        {errors.identifier?.message && (
          <div className="small text-danger mt-1 d-flex align-items-center gap-1">{errors.identifier.message}</div>
        )}
      </div>

      <div>
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              id="password"
              name={field.name}
              label="Kata sandi"
              placeholder="Kata sandi"
              type="password"
              className={`${errors.password?.message || apiErrorMessage ? "is-invalid" : ""}`}
              icon={<Lock size={16} className="me-1 flex-shrink-0" />}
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

        {errors.password?.message && <div className="small text-danger mt-1">{errors.password.message}</div>}
      </div>

      {/* <MyTextLink
        to="/forgot-password"
        className="text-decoration-underline align-self-end"
        style={{ textUnderlineOffset: "3px" }}
      >
        Lupa kata sandi
      </MyTextLink> */}

      <div className="d-flex gap-1 align-items-center">
        <Form.Check
          id="save-login-credentials"
          type="checkbox"
          label="Simpan data login di browser"
          checked={saveCredentials}
          onChange={(event) => setSaveCredentials(event.target.checked)}
          disabled={loginMutation.isPending}
          className="small"
        />
        <a
          href="https://kreasita.com/wp-content/uploads/2020/10/tutorial-menggambar-bebek-kreasita.jpg"
          target="_blank"
          rel="noopener noreferrer"
          className="d-flex text-decoration-none h-100 mb-1"
          style={{ color: "var(--airmail-mid)" }}
          title="Lihat tutorial menyimpan data login"
          aria-label="Buka tutorial menyimpan data login di tab baru"
        >
          <CircleHelp size={15} />
        </a>
      </div>

      <MyButton type="submit" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? (
          <span className="d-flex align-items-center gap-2">
            <LoadingSpinner height={20} width={20} color="#F8F9FA" strokeWidth={3} />
            Sedang masuk...
          </span>
        ) : (
          <span>Masuk</span>
        )}
      </MyButton>
    </Form>
  );
}
