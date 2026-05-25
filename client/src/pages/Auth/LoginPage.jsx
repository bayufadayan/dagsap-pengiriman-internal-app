import AuthLayout from "@/layouts/AuthLayout";
import LoginForm from "@/components/form/Auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthLayout
      title={
        <>
          <span className="fs-5">Selamat Datang,</span>
          <br />
          <span>Sistem Pengiriman Internal Dagsap</span>
        </>
      }
      description="Sistem pengelolaan pengantaran internal PT Dagsap Endura Eatore.."
    >
      <LoginForm />
    </AuthLayout>
  );
}
