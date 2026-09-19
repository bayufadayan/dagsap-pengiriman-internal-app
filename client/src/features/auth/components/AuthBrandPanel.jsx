import AppLogo from "@/assets/app-logo.svg";
import AuthIllustration from "@/assets/images/auth-illustration.png";

export default function AuthBrandPanel({ children }) {
  return (
    <section className="auth-brand-panel d-flex flex-column justify-content-between text-center">
      <div>
        <img src={AppLogo} alt="SPID" className="auth-brand-logo mb-4" />

        <h1 className="auth-brand-title mb-3">
          Sistem Pengiriman Internal
          <br />
          PT Dagsap Endura Eatore
        </h1>

        <p className="auth-brand-description mb-0">
          Kelola pengiriman internal dari pembuatan, penugasan driver, hingga penerimaan akhir
          dengan lebih rapi dan terpantau.
        </p>

        {children}
      </div>

      <div className="auth-illustration-wrapper">
        <img
          src={AuthIllustration}
          alt="Ilustrasi pengiriman internal"
          className="auth-illustration"
        />
      </div>

      <p className="auth-version mb-0">{import.meta.env.VITE_APP_RELEASE}</p>
    </section>
  );
}
