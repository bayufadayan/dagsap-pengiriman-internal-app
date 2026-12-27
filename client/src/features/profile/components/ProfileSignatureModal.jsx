import "./ProfileSignatureModal.css";

import { PenLine, RotateCcw, Save } from "lucide-react";
import { useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import SignatureCanvas from "react-signature-canvas";

import { updateMySignature } from "../api/profileApi";

export default function ProfileSignatureModal({ onClose, onSaved }) {
  const canvasRef = useRef(null);
  const [size] = useState(() => Math.min(400, Math.max(160, window.innerWidth - 72)));
  const [hasInk, setHasInk] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleClear() {
    canvasRef.current.clear();
    setHasInk(false);
    setError("");
  }

  async function handleSave() {
    if (canvasRef.current.isEmpty() || saving) return;

    setSaving(true);
    setError("");
    try {
      const canvas = canvasRef.current.getCanvas();
      const file = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!file) throw new Error("Tanda tangan gagal diproses.");

      const data = await updateMySignature(file);
      onSaved(data.signature_url);
    } catch (err) {
      setError(err.response?.data?.message ?? "Tanda tangan gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal show centered backdrop="static" onHide={saving ? undefined : onClose}>
      <Modal.Header closeButton={!saving} closeLabel="Tutup tanda tangan">
        <Modal.Title as="h2" className="profile-signature-modal__title">Tanda Tangan</Modal.Title>
      </Modal.Header>
      <Modal.Body className="profile-signature-modal__body">
        <p>Gambar tanda tangan Anda di dalam kotak.</p>
        <div className="profile-signature-modal__canvas">
          <SignatureCanvas
            ref={canvasRef}
            penColor="#17324f"
            clearOnResize={false}
            onBegin={() => setHasInk(true)}
            onEnd={() => setHasInk(!canvasRef.current.isEmpty())}
            canvasProps={{ width: size, height: size, "aria-label": "Area menggambar tanda tangan" }}
          />
          {!hasInk && (
            <span className="profile-signature-modal__hint" aria-hidden="true">
              <PenLine size={22} />
              Gambar tanda tangan di sini
            </span>
          )}
        </div>
        {error && <div className="alert alert-danger mt-3 mb-0" role="alert">{error}</div>}
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" onClick={handleClear} disabled={!hasInk || saving}>
          <RotateCcw size={16} aria-hidden="true" /> Ulangi
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={!hasInk || saving}>
          <Save size={16} aria-hidden="true" /> {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
