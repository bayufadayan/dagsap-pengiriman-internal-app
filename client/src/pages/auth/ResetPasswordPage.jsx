import { KeyRound } from "lucide-react";
import AuthLayout from "@/layouts/AuthLayout";
import ResetPasswordForm from "@/components/forms/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Buat Kata Sandi Baru"
      description="Masukkan kata sandi baru untuk mengamankan kembali akun Anda."
      icon={KeyRound}
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
