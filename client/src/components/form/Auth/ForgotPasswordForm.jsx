import { Form } from "react-bootstrap";
import { MyInputField } from "../../ui/MyInputField";
import { MyButton } from "../../ui/MyButton";

export default function ForgotPasswordForm() {
  return (
    <Form className="d-flex flex-column gap-3">
      <MyInputField id="forgot-email" label="Email" placeholder="Email" />

      <MyButton type="submit">Kirim Tautan Reset</MyButton>
    </Form>
  );
}
