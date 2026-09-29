import "./LoginForm.css";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { useAuth } from "../context/AuthContext";

export default function LoginForm() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const identifier = String(formData.get("identifier") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await login(identifier, password);
    } catch (error) {
      setErrorMessage(error.response?.data?.message ?? "Tidak bisa masuk. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="login-form"
      onSubmit={handleSubmit}
      onChange={() => setErrorMessage("")}
      aria-busy={isSubmitting}
      aria-describedby={errorMessage ? "login-error" : undefined}
    >
      {errorMessage && (
        <p id="login-error" className="login-form__error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="login-form__field">
        <label htmlFor="login-identifier">NIK Karyawan</label>
        <input
          id="login-identifier"
          name="identifier"
          type="text"
          placeholder="Masukkan ID karyawan"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          pattern=".*\S.*"
          title="Masukkan ID karyawan, bukan hanya spasi."
          disabled={isSubmitting}
          required
        />
      </div>
      <div className="login-form__field">
        <label htmlFor="login-password">Kata sandi</label>
        <div className="login-form__password-control">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
            disabled={isSubmitting}
            required
          />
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
        </div>
      </div>
      <button className="login-form__submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sedang masuk..." : "Masuk"}
      </button>
    </form>
  );
}
