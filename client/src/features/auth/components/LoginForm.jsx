import "./LoginForm.css";

import { CircleHelp, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import MyButton from "@/components/ui/MyButton";
import MyTextField from "@/components/ui/MyTextField";
import { RESOURCE_LINKS } from "@/lib/constants/resourceLinks";

import { useAuth } from "../context/AuthContext";

const saveLoginGuide = RESOURCE_LINKS.find(
  (resource) => resource.label === "Cara menyimpan informasi login di Browser",
);

export default function LoginForm() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [saveCredentials, setSaveCredentials] = useState(true);
  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const serverError = errors.root?.server?.message;

  async function onSubmit(data) {
    clearErrors("root.server");
    const identifier = data.identifier.trim();

    try {
      await login(identifier, data.password);

      if (
        saveCredentials &&
        window.isSecureContext &&
        "PasswordCredential" in window &&
        navigator.credentials?.store
      ) {
        try {
          const credential = new window.PasswordCredential({
            id: identifier,
            password: data.password,
            origin: window.location.origin,
          });

          await navigator.credentials.store(credential);
        } catch {
          // Password manager browser tidak boleh menggagalkan proses login.
        }
      }
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error.response?.data?.message ?? "Tidak bisa masuk. Coba lagi.",
      });
    }
  }

  return (
    <form
      className="login-form"
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => clearErrors("root.server")}
      aria-busy={isSubmitting}
      aria-describedby={serverError ? "login-error" : undefined}
      noValidate
    >
      {serverError && (
        <p id="login-error" className="login-form__error" role="alert">
          {serverError}
        </p>
      )}

      <MyTextField
        id="login-identifier"
        label="NIK Karyawan"
        type="text"
        placeholder="Masukkan ID karyawan"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        error={errors.identifier?.message}
        disabled={isSubmitting}
        {...register("identifier", {
          required: "NIK karyawan wajib diisi.",
          validate: (value) => value.trim().length > 0 || "NIK karyawan wajib diisi.",
        })}
      />

      <MyTextField
        id="login-password"
        label="Kata sandi"
        type={showPassword ? "text" : "password"}
        placeholder="Masukkan kata sandi"
        autoComplete="current-password"
        className="mt-1"
        required
        error={errors.password?.message}
        disabled={isSubmitting}
        endAdornment={
          <button
            className="login-form__password-toggle"
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-controls="login-password"
            aria-pressed={showPassword}
            disabled={isSubmitting}
          >
            {showPassword ? (
              <EyeOff size={20} aria-hidden="true" />
            ) : (
              <Eye size={20} aria-hidden="true" />
            )}
          </button>
        }
        {...register("password", {
          required: "Kata sandi wajib diisi.",
        })}
      />

      <div className="login-form__save-credentials">
        <label className="login-form__save-label" htmlFor="save-login-credentials">
          <input
            id="save-login-credentials"
            type="checkbox"
            checked={saveCredentials}
            onChange={(event) => setSaveCredentials(event.target.checked)}
            disabled={isSubmitting}
          />
          <span>Simpan data login di browser</span>
        </label>

        {saveLoginGuide && (
          <a
            className="login-form__save-help"
            href={saveLoginGuide.url}
            aria-label={saveLoginGuide.label}
            title={saveLoginGuide.label}
          >
            <CircleHelp size={17} aria-hidden="true" />
          </a>
        )}
      </div>

      <MyButton className="login-form__submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sedang masuk..." : "Masuk"}
      </MyButton>
    </form>
  );
}
