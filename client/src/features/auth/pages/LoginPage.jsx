import { useEffect, useState } from "react";
import { LogIn, PackageSearch, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AppLogo from "@/assets/app-logo.svg";
import ModalShell from "@/components/shared/ModalShell";
import AuthLayout from "@/layouts/AuthLayout";

import LoginForm from "../components/LoginForm";

import styles from "./LoginPage.module.css";

function TrackingSearchForm({ value, onChange, onSubmit, isModal = false }) {
  return (
    <form
      className={isModal ? styles.modalSearchForm : styles.desktopSearchForm}
      onSubmit={onSubmit}
    >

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
          autoFocus={isModal}
        />
        <button type="submit">Cari</button>
      </div>
    </form>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [trackingCode, setTrackingCode] = useState("");
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);

  useEffect(() => {
    if (!isTrackingModalOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsTrackingModalOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isTrackingModalOpen]);

  const handleTrackingSearch = (event) => {
    event.preventDefault();
    const cleanCode = trackingCode.trim().toUpperCase();

    if (!cleanCode) return;

    setIsTrackingModalOpen(false);
    navigate(`/tracking?code=${encodeURIComponent(cleanCode)}`);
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
        <ModalShell maxWidth={420} onClose={() => setIsTrackingModalOpen(false)}>
          <section className={styles.trackingModal}>
            <header>
              <span className={styles.modalIcon}>
                <PackageSearch size={21} />
              </span>
              <div>
                <h2>Lacak pengiriman</h2>
                <p>Masukkan kode pengiriman untuk melihat status terbarunya.</p>
              </div>
              <button
                type="button"
                className={styles.modalCloseButton}
                onClick={() => setIsTrackingModalOpen(false)}
                aria-label="Tutup pencarian"
              >
                <X size={18} />
              </button>
            </header>

            <TrackingSearchForm
              value={trackingCode}
              onChange={setTrackingCode}
              onSubmit={handleTrackingSearch}
              isModal
            />

            <p className={styles.modalHint}>
              Kode pengiriman dapat dilacak tanpa harus masuk ke akun SPID.
            </p>
          </section>
        </ModalShell>
      )}
    </>
  );
}
