import { Container } from "react-bootstrap";
import cn from "@/utils/cn";
import AuthBackground from "@/assets/images/auth-background.png";
import AppLogo from "@/assets/app-logo.svg";

export default function AuthLayout({ title, description, children, isLoginPage = false }) {
  return (
    <main className="background-light position-relative d-flex flex-column justify-content-center vh-100 px-3 overflow-hidden">
      <div className="position-absolute top-0 start-0 w-100 h-100 z-0">
        <img
          src={AuthBackground}
          alt="Auth Background"
          className="w-100 h-100"
          style={{ objectFit: "cover", opacity: 0.5 }}
        />
      </div>

     <Container className={cn("position-relative z-1 d-inline-block p-4 rounded border bg-white", isLoginPage ? "pt-0" : "pt-5")}>
        {!isLoginPage && (
          <figure className="position-absolute top-0 start-50 translate-middle bg-white border rounded-circle p-3 m-0 shadow-sm d-flex align-items-center justify-content-center">
            <img className="d-block auth-logo" src={AppLogo} alt="App Logo" />
          </figure>
        )}
        <div className="d-flex flex-column gap-1 mt-4 mb-2 text-center">
          <h1 className="header-font primary-font-color fw-bold">{title}</h1>
          <p className="dark-font-color">{description}</p>
        </div>
        {children}
      </Container>
    </main>
  );
}
