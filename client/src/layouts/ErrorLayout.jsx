import { Container } from "react-bootstrap";
import { MyButton } from "@/components/ui/MyButton";

export default function ErrorLayout({ code, message, children }) {
  return (
    <main className="d-flex flex-column justify-content-center vh-100 px-3">
      <Container className="d-inline-block p-4 rounded">
        <h1 className="header-font fw-bold mb-3 text-center">{code}</h1>
        <p className="text-center">{message}</p>
        {children}
        <MyButton className="mt-5" href="/">
          Kembali ke halaman utama
        </MyButton>
      </Container>
    </main>
  );
}
