import { Form } from "react-bootstrap";
import { MyInputField } from "../../ui/MyInputField";
import MyTextLink from "../../ui/MyTextLink";
import { MyButton } from "../../ui/MyButton";

export default function LoginForm() {
  return (
    <Form className="d-flex flex-column gap-3">
      <MyInputField id="email" label="Email" placeholder="Email" />

      <MyInputField id="password" label="Kata sandi" placeholder="Kata sandi" type="password" />

      <MyTextLink
        to="/forgot-password"
        className="text-decoration-underline align-self-end"
        style={{ textUnderlineOffset: "3px" }}
      >
        Lupa kata sandi
      </MyTextLink>

      <MyButton type="submit">Masuk</MyButton>
    </Form>
  );
}
