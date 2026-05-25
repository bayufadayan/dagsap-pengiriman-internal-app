import AuthLayout from "@/layouts/AuthLayout";
import ResetPasswordForm from "@/components/form/Auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Reset kata sandi"
      description="Silakan buat password baru untuk akun kamu."
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
