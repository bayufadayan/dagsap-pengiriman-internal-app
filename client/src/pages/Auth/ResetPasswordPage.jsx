import AuthLayout from "@/layouts/AuthLayout";
import ResetPasswordForm from "@/components/form/Auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Buat Kata Sandi Baru"
      description="Masukkan kata sandi baru untuk mengamankan kembali akun Anda."
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
