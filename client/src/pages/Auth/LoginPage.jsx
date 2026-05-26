import AuthLayout from "@/layouts/AuthLayout";
import LoginForm from "@/components/form/Auth/LoginForm";
import AppLogo from "@/assets/app-logo.svg";

export default function LoginPage() {
  return (
    <AuthLayout
      title={
        <>
          <span className="fs-5 dark-font-color">Selamat Datang di</span>
          <figure className="d-flex mx-auto my-1" style={{ width: 230, height: 100 }}>
            <img src={AppLogo} alt="App Logo" className="img-fluid d-block" style={{ maxWidth: "100%", maxHeight: "100%" }} />
          </figure>
        </>
      }
      description="Sistem pengiriman internal dokumen dan barang PT Dagsap Endura Eatore"
      isLoginPage={true}
    >
      <LoginForm />
    </AuthLayout>
  );
}
