import { Container } from "react-bootstrap";
import ResetPasswordForm from "@/components/form/Auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <main className="d-flex flex-column justify-content-center vh-100 px-3">
      <Container className="d-inline-block p-4 rounded border">
        <h1 className="header-font fw-bold mb-3">Reset kata sandi</h1>
        <p>Silakan buat password baru untuk akun kamu.</p>

        <ResetPasswordForm />
      </Container>
    </main>
  );
}
