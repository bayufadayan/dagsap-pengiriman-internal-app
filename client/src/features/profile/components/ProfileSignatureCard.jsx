import { PenLine } from "lucide-react";
import { useState } from "react";

import ProfileSignatureModal from "./ProfileSignatureModal";

export default function ProfileSignatureCard({ signatureUrl, onSaved }) {
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState("");

  function handleSaved(url) {
    onSaved(url);
    setShowModal(false);
    setMessage("Tanda tangan berhasil disimpan.");
  }

  return (
    <section className="profile-page__card profile-page__signature-card">
      <header className="profile-page__section-header">
        <span aria-hidden="true"><PenLine size={18} /></span>
        <div>
          <h2>Tanda Tangan</h2>
          <p>Tanda tangan Anda untuk dokumen yang memerlukan persetujuan.</p>
        </div>
      </header>

      <div className="profile-page__signature-content">
        <div className="profile-page__signature-preview">
          {signatureUrl ? (
            <img src={signatureUrl} alt="Tanda tangan Anda" />
          ) : (
            <span><PenLine size={22} aria-hidden="true" />Belum ada tanda tangan</span>
          )}
        </div>
        <button
          type="button"
          className="btn btn-primary profile-page__signature-button"
          onClick={() => { setMessage(""); setShowModal(true); }}
        >
          <PenLine size={16} aria-hidden="true" />
          {signatureUrl ? "Ganti Tanda Tangan" : "Buat Tanda Tangan"}
        </button>
      </div>

      {message && <p className="profile-page__signature-success" role="status">{message}</p>}
      {showModal && <ProfileSignatureModal onClose={() => setShowModal(false)} onSaved={handleSaved} />}
    </section>
  );
}
