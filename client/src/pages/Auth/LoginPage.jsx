import { Container } from "react-bootstrap";
import LoginForm from "@/components/form/LoginForm";

export default function LoginPage() {
  return (
    <main className="d-flex flex-column justify-content-center vh-100 px-3">
      <Container className="d-inline-block p-4 rounded border">
        <h1 className="header-font fw-bold mb-3">
          <span className="fs-5">
          Selamat Datang,
          </span>
          <br />
          <span>
            Sistem Pengiriman Internal Dagsap
          </span>
        </h1>
        <p>Sistem pengelolaan pengantaran internal PT Dagsap Endura Eatore..</p>

        <LoginForm />
      </Container>
    </main>
  )
}
