import { Form } from "react-bootstrap";
import { MyInputField } from "../../ui/MyInputField";
import { MyButton } from "../../ui/MyButton";

export default function ResetPasswordForm() {
  return (
    <Form className="d-flex flex-column gap-3">
      <MyInputField
        label="Kata Sandi Baru"
        id="new-password"
        placeholder="Masukkan kata sandi baru"
        type="password"
      />
      <MyInputField
        label="Konfirmasi Kata Sandi"
        id="confirm-password"
        placeholder="Ulangi kata sandi baru"
        type="password"
      />
      <MyButton>Simpan Kata Sandi</MyButton>
    </Form>
  );
}
