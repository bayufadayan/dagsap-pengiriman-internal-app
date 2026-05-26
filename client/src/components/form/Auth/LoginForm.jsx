import { Form } from "react-bootstrap";
import { MyInputField } from "../../ui/MyInputField";
import MyTextLink from "../../ui/MyTextLink";
import { MyButton } from "../../ui/MyButton";

export default function LoginForm() {
  return (
    <Form className="d-flex flex-column gap-3">
      <MyInputField label="Email" id="email" placeholder="Email" />
      <MyInputField label="Password" id="password" placeholder="Password" type="password" />
      <MyTextLink
        href="/forgot-password"
        className="text-decoration-underline align-self-end"
        style={{ textUnderlineOffset: "3px" }}
      >
        Lupa kata sandi
      </MyTextLink>
      <MyButton>Masuk</MyButton>
    </Form>
  );
}
