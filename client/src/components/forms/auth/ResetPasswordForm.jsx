import { Form } from "react-bootstrap";
import { MyInputField } from "../../ui/MyInputField";
import { MyButton } from "../../ui/MyButton";

export default function ResetPasswordForm() {
  return (
    <Form className="d-flex flex-column gap-3">
      <MyInputField
        id="new-password"
        label="Kata sandi baru"
        placeholder="Masukkan kata sandi baru"
        type="password"
      />

      <MyInputField
        id="confirm-password"
        label="Ulangi kata sandi"
        placeholder="Ulangi kata sandi"
        type="password"
      />

      <MyButton type="submit">Simpan Kata Sandi</MyButton>

      <p className="small mb-0 mt-3">
        Minimal 8 karakter, kombinasi
        <br />
        huruf dan angka lebih disarankan.
      </p>
    </Form>
  );
}
