import "./AuthLayout.css";

import AppLogo from "@/assets/app-logo.svg";
import AuthIllustration from "@/assets/images/auth-illustration.png";
import AuthBrandPanel from "@/features/auth/components/AuthBrandPanel";

export default function AuthLayout({
  title,
  description,
  children,
  onTrackingSearch,
  mobileTopAction,
}) {
  const release = import.meta.env.VITE_APP_RELEASE;

  return (
    <main className="auth-layout">
      <div className="auth-layout__container">
        <div className="auth-layout__shell">
          <div className="auth-layout__desktop-brand">
            <AuthBrandPanel onTrackingSearch={onTrackingSearch} />
          </div>

          <header className="auth-layout__mobile-brand">
            <div className="auth-layout__mobile-toolbar">
              <img className="auth-layout__mobile-logo" src={AppLogo} alt="SPID" />
              {mobileTopAction}
            </div>
            <div className="auth-layout__mobile-intro">
              <div>
                <p className="auth-layout__mobile-heading">Sistem Pengiriman Internal</p>
                <p className="auth-layout__mobile-company">PT Dagsap Endura Eatore</p>
              </div>
              <img src={AuthIllustration} alt="" aria-hidden="true" />
            </div>
          </header>

          <section className="auth-layout__form-panel" aria-labelledby="auth-title">
            <div className="auth-layout__form-content">
              <header className="auth-layout__form-header">
                <h1 id="auth-title">{title}</h1>
                <p>{description}</p>
              </header>
              <div>
                {children}
              </div>
            </div>
          </section>
        </div>

        <footer className="auth-layout__footer">
          <span>PT. Dagsap Endura Eatore</span>
          {release && <span>{release}</span>}
        </footer>
      </div>
    </main>
  );
}
