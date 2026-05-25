import { Container } from "react-bootstrap";
import ForgotPasswordForm from "@/components/form/Auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
	return (
		<main className="d-flex flex-column justify-content-center vh-100 px-3">
			<Container className="d-inline-block p-4 rounded border">
				<h1 className="header-font fw-bold mb-3">
					Lupa kata sandi
				</h1>
				<p>
					Masukkan email akun kamu, nanti kami kirim tautan untuk reset kata sandi.
				</p>

				<ForgotPasswordForm />
			</Container>
		</main>
	);
}
