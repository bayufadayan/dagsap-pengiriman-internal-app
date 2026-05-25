import { Form } from "react-bootstrap";
import { MyInputField } from "../../ui/MyInputField";
import MyTextLink from "../../ui/MyTextLink";
import { MyButton } from "../../ui/MyButton";

export default function ResetPasswordForm() {
  return (
    <Form className="d-flex flex-column gap-3">
      <MyInputField
        label="Password Baru"
        id="new-password"
        placeholder="Password Baru"
        type="password"
      />
      <MyInputField
        label="Konfirmasi Password"
        id="confirm-password"
        placeholder="Konfirmasi Password"
        type="password"
      />
      <MyButton>Simpan Password Baru</MyButton>
      <MyTextLink href="/login">Kembali ke login</MyTextLink>
    </Form>
  );
}
