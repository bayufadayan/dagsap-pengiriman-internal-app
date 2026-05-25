import { Form } from "react-bootstrap";
import { MyInputField } from "../../ui/MyInputField";
import MyTextLink from "../../ui/MyTextLink";
import { MyButton } from "../../ui/MyButton";

export default function ForgotPasswordForm() {
  return (
    <Form className="d-flex flex-column gap-3">
      <MyInputField label="Email" id="forgot-email" placeholder="Email" />
      <MyButton>Kirim tautan reset</MyButton>
      <MyTextLink href="/login">Kembali ke login</MyTextLink>
    </Form>
  );
}
