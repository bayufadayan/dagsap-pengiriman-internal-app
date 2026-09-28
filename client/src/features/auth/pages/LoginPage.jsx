import "./LoginPage.css";

import { Search } from "lucide-react";
import { useState } from "react";

import AuthLayout from "@/layouts/AuthLayout";

import LoginForm from "../components/LoginForm";
import TrackingSearchForm from "../components/TrackingSearchForm";
import TrackingSearchModal from "../components/TrackingSearchModal";

export default function LoginPage() {
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");

  function openTrackingSearch(code = "") {
    setTrackingCode(code);
    setIsTrackingOpen(true);
  }

  return (
    <>
      <AuthLayout
        title="Masuk ke SPID"
        description="Selamat datang kembali. Gunakan akun karyawan Anda untuk melanjutkan."
        desktopBrandContent={<TrackingSearchForm onSearch={openTrackingSearch} />}
        mobileTopAction={
          <button
            className="login-page__tracking-button"
            type="button"
            onClick={() => openTrackingSearch()}
          >
            <Search size={17} aria-hidden="true" />
            Cari kiriman
          </button>
        }
      >
        <LoginForm />
      </AuthLayout>
      {isTrackingOpen && (
        <TrackingSearchModal initialCode={trackingCode} onClose={() => setIsTrackingOpen(false)} />
      )}
    </>
  );
}
