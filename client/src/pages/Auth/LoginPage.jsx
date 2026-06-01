import { LogIn } from "lucide-react";
import AuthLayout from "@/layouts/AuthLayout";
import LoginForm from "@/components/form/Auth/LoginForm";
import AppLogo from "@/assets/app-logo.svg";

export default function LoginPage() {
  return (
    <AuthLayout
      title="Masuk ke SPID"
      description="Untuk melanjutkan akses ke dalam sistem, silakan login menggunakan akun Anda."
      mobileTitle={
        <>
          <span className="d-block fs-6 fw-bold dark-font-color mb-2">Selamat Datang di</span>

          <img
            src={AppLogo}
            alt="SPID"
            className="d-block mx-auto"
            style={{ width: 220, maxWidth: "100%" }}
          />
        </>
      }
      mobileDescription="Sistem pengelolaan pengiriman dan pelacakan dokumen internal PT Dagsap Endura Eatore"
      icon={LogIn}
      isLoginPage
    >
      <LoginForm />
    </AuthLayout>
  );
}
