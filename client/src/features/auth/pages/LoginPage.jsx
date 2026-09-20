import { useState } from "react";
import { LogIn, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import AppLogo from "@/assets/app-logo.svg";
import PublicTrackingSearchModal from "@/features/shipments/components/PublicTrackingSearchModal";
import AuthLayout from "@/layouts/AuthLayout";

import LoginForm from "../components/LoginForm";

import styles from "./LoginPage.module.css";

function TrackingSearchForm({ value, onChange, onSubmit }) {
  return (
    <form className={styles.desktopSearchForm} onSubmit={onSubmit}>

      <div className={styles.searchControl}>
        <span className={styles.searchIcon} aria-hidden="true">
          <Search size={17} />
        </span>
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          placeholder="Cari pengiriman, masukan kode pengiriman"
          aria-label="Kode pengiriman"
          autoComplete="off"
          maxLength={80}
          required
        />
        <button type="submit">Cari</button>
      </div>
    </form>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [trackingCode, setTrackingCode] = useState("");
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);

  const handleTrackingSearch = (event) => {
    event.preventDefault();
    const cleanCode = trackingCode.trim().toUpperCase();

    if (!cleanCode) return;

    setIsTrackingModalOpen(false);
    navigate(`/tracking?code=${encodeURIComponent(cleanCode)}`, {
      state: { trackingReturnTo: `${location.pathname}${location.search}` },
    });
  };

  return (
    <>
      <AuthLayout
        title="Masuk ke SPID"
        description="Untuk melanjutkan akses ke dalam sistem, silakan login menggunakan akun Anda."
        mobileTitle={
          <div>
            <span className="d-block fs-6 fw-bold dark-font-color mb-2">Selamat Datang di</span>

            <img
              src={AppLogo}
              alt="SPID"
              className="d-block mx-auto"
              style={{ width: 220, maxWidth: "100%" }}
            />
          </div>
        }
        mobileDescription="Sistem pengiriman internal dokumen dan barang PT Dagsap Endura Eatore"
        icon={LogIn}
        isLoginPage={true}
        desktopBrandContent={
          <TrackingSearchForm
            value={trackingCode}
            onChange={setTrackingCode}
            onSubmit={handleTrackingSearch}
          />
        }
        mobileTopAction={
          <button
            type="button"
            className={styles.mobileTrackingButton}
            onClick={() => setIsTrackingModalOpen(true)}
          >
            <Search size={16} />
            Cari kiriman
          </button>
        }
      >
        <LoginForm />
      </AuthLayout>

      {isTrackingModalOpen && (
        <PublicTrackingSearchModal onClose={() => setIsTrackingModalOpen(false)} />
      )}
    </>
  );
}
