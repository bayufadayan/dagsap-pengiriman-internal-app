import { LockKeyhole } from "lucide-react";
import AuthLayout from "@/layouts/AuthLayout";
import ForgotPasswordForm from "@/components/forms/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Lupa Kata Sandi"
      description="Masukkan email akun Anda untuk menerima tautan reset kata sandi."
      icon={LockKeyhole}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
