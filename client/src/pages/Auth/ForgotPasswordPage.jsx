import AuthLayout from "@/layouts/AuthLayout";
import ForgotPasswordForm from "@/components/form/Auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Lupa kata sandi"
      description="Masukkan email akun kamu, nanti kami kirim tautan untuk reset kata sandi."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
