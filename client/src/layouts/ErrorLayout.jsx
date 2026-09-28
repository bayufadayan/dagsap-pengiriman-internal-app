import "./ErrorLayout.css";

import dagsapLogo from "@/assets/logo-dagsap.webp";
import MyButton from "@/components/ui/MyButton";

export default function ErrorLayout({ code, message, stampLabel, onRetry, children }) {
  return (
    <main className="error-layout">
      <svg
        className="error-layout__backdrop"
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M1440 380V1000H760Z" fill="currentColor" opacity="0.05" />
        <path d="M1440 700V1000H1110Z" className="error-layout__backdrop-accent" />
      </svg>

      <header className="error-layout__brand">
        <img
          className="error-layout__logo"
          src={dagsapLogo}
          alt="Logo PT. Dagsap Endura Eatore"
          width="4725"
          height="3545"
        />
        <div className="error-layout__brand-copy">
          <p className="error-layout__app-description">Sistem Pengiriman Internal</p>
          <p className="error-layout__company">PT. Dagsap Endura Eatore</p>
        </div>
      </header>

      <div className="error-layout__content">
        <p className="error-layout__code">
          <span className="error-layout__code-label">Kode error</span>
          <span className="error-layout__code-value">{code}</span>
        </p>

        <div className="error-layout__details">
          {stampLabel && (
            <div className="error-layout__symbol" aria-hidden="true">
              {stampLabel}
            </div>
          )}
          <h1 className="error-layout__title">{message}</h1>
          {children && <div className="error-layout__description">{children}</div>}

          <div className="error-layout__actions">
            {onRetry && (
              <MyButton
                className="error-layout__button error-layout__button--primary"
                onClick={onRetry}
              >
                Coba lagi
              </MyButton>
            )}
            <MyButton
              className={`error-layout__button error-layout__button--${onRetry ? "secondary" : "primary"}`}
              href="/"
            >
              Kembali ke halaman utama
            </MyButton>
          </div>
        </div>
      </div>
    </main>
  );
}
