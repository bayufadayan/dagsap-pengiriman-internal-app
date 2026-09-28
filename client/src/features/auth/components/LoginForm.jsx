import "./LoginForm.css";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    // TODO: Hubungkan autentikasi setelah tahap UI selesai.
    setIsSubmitted(true);
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} onChange={() => setIsSubmitted(false)}>
      <div className="login-form__field">
        <label htmlFor="login-identifier">ID Karyawan</label>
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
            required
          />
          <button
            className="login-form__password-toggle"
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-controls="login-password"
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff size={20} aria-hidden="true" />
            ) : (
              <Eye size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      <button className="login-form__submit" type="submit">
        Masuk
      </button>
      <p className="login-form__feedback" role="status">
        {isSubmitted && "Form siap. Autentikasi belum diaktifkan pada pratinjau ini."}
      </p>
      <p className="login-form__preview-note">
        Pratinjau tampilan. Login belum terhubung ke sistem.
      </p>
    </form>
  );
}
