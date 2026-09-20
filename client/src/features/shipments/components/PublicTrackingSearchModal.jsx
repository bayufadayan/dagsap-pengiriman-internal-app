import { useEffect, useState } from "react";
import { PackageSearch, Search, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import ModalShell from "@/components/shared/ModalShell";

import styles from "./PublicTrackingSearchModal.module.css";

export default function PublicTrackingSearchModal({ onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [trackingCode, setTrackingCode] = useState("");

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanCode = trackingCode.trim().toUpperCase();

    if (!cleanCode) return;

    onClose();
    navigate(`/tracking?code=${encodeURIComponent(cleanCode)}`, {
      state: { trackingReturnTo: `${location.pathname}${location.search}` },
    });
  };

  return (
    <ModalShell maxWidth={420} onClose={onClose}>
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
            onClick={onClose}
            aria-label="Tutup pencarian"
          >
            <X size={18} />
          </button>
        </header>

        <form className={styles.modalSearchForm} onSubmit={handleSubmit}>
          <div className={styles.searchControl}>
            <span className={styles.searchIcon} aria-hidden="true">
              <Search size={17} />
            </span>
            <input
              type="text"
              value={trackingCode}
              onChange={(event) => setTrackingCode(event.target.value.toUpperCase())}
              placeholder="Cari pengiriman, masukan kode pengiriman"
              aria-label="Kode pengiriman"
              autoComplete="off"
              maxLength={80}
              required
              autoFocus
            />
            <button type="submit">Cari</button>
          </div>
        </form>

        <p className={styles.modalHint}>
          Kode pengiriman dapat dilacak tanpa harus masuk ke akun SPID.
        </p>
      </section>
    </ModalShell>
  );
}
