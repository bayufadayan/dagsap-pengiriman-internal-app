import { Container } from "react-bootstrap";

export default function AuthLayout({ title, description, children }) {
	return (
		<main className="d-flex flex-column justify-content-center vh-100 px-3">
			<Container className="d-inline-block p-4 rounded border">
				{title ? (
					<h1 className="header-font fw-bold mb-3">{title}</h1>
				) : null}
				{description ? <p>{description}</p> : null}

				{children}
			</Container>
		</main>
	);
}
