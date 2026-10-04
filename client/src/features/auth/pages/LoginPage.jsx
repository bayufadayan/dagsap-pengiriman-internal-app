import "./LoginPage.css";

import { Search } from "lucide-react";
import { useState } from "react";

import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import AuthLayout from "@/layouts/AuthLayout";

import LoginForm from "../components/LoginForm";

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
        description="Untuk melanjutkan akses ke dalam sistem, silakan login menggunakan akun Anda."
        onTrackingSearch={openTrackingSearch}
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
