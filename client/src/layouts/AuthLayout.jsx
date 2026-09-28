import { Container } from "react-bootstrap";
import cn from "@/utils/cn";
import AuthBackground from "@/assets/images/auth-background.png";
import AppLogo from "@/assets/app-logo.svg";
import AuthBrandPanel from "@/features/auth/components/AuthBrandPanel";

export default function AuthLayout({
  title,
  description,
  mobileTitle,
  mobileDescription,
  icon: Icon,
  children,
  isLoginPage = false,
  desktopBrandContent,
  mobileTopAction,
}) {
  const finalMobileTitle = mobileTitle ?? title;
  const finalMobileDescription = mobileDescription ?? description;

  return (
    <main className="auth-page position-relative min-vh-100 overflow-hidden">
      <img src={AuthBackground} alt="" aria-hidden="true" className="auth-bg" />

      {mobileTopAction && (
        <div className="auth-mobile-top-action d-lg-none">
          {mobileTopAction}
        </div>
      )}

      <Container className="auth-container position-relative z-1">
        {/* Desktop Layout */}
        <div className="auth-shell d-none d-lg-grid">
          <AuthBrandPanel>{desktopBrandContent}</AuthBrandPanel>

          <section className="auth-form-panel d-flex align-items-center justify-content-center">
            <div className="auth-form-content w-100">
              {Icon && (
                <div className="auth-icon-badge mx-auto mb-3">
                  <Icon size={38} strokeWidth={2.5} />
                </div>
              )}

              <div className="text-center mb-4">
                <h2 className="auth-form-title mb-3">{title}</h2>
                <p className="auth-form-description mb-0">{description}</p>
              </div>

              {children}
            </div>
          </section>
        </div>

        {/* Mobile Layout */}
        <div className="auth-mobile-wrapper d-lg-none margin-negative-top-5">
          <section className={cn("auth-mobile-card position-relative bg-white border", isLoginPage ? "pt-4" : "pt-5")}>
            {!isLoginPage && (
              <figure className="auth-mobile-logo-badge">
                <img src={AppLogo} alt="SPID" />
              </figure>
            )}

            <div className="text-center mb-4">
              <h1 className="auth-mobile-title mb-3 header-font">{finalMobileTitle}</h1>
              <p className="auth-mobile-description mb-0">{finalMobileDescription}</p>
            </div>

            {children}
          </section>

          {isLoginPage && <p className="auth-mobile-version mb-0">{import.meta.env.VITE_APP_RELEASE}</p>}
        </div>
      </Container>
    </main>
  );
}
