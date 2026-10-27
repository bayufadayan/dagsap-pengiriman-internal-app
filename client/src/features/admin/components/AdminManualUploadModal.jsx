import "./AdminManualUploadModal.css";

import { useId, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { uploadAdminFile } from "../api/adminSupportApi";

export default function AdminManualUploadModal({ onClose, onSaved }) {
  const titleId = useId();
  const hintId = `${titleId}-hint`;
  const uploading = useRef(false);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState(null);
  const [copied, setCopied] = useState(false);

  async function upload(event) {
    event.preventDefault();
    if (uploading.current) return;
    setError("");
    if (!file) {
      setError("Pilih satu file untuk diupload.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran file maksimal 10 MB.");
      return;
    }
    uploading.current = true;
    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("file", file);
      const result = await uploadAdminFile(payload);
      setUploaded(result);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Upload gagal. Coba lagi.");
    } finally {
      uploading.current = false;
      setSaving(false);
    }
  }

  async function copyUrl() {
    setError("");
    try {
      await navigator.clipboard.writeText(uploaded.image_url);
      setCopied(true);
    } catch {
      setCopied(false);
      setError("Salin otomatis gagal. Pilih dan salin URL secara manual.");
    }
  }

  return (
    <Modal
      show
      centered
      scrollable
      className="admin-manual-upload"
      aria-labelledby={titleId}
      onHide={saving ? undefined : onClose}
      backdrop={saving ? "static" : true}
      keyboard={!saving}
    >
      <Modal.Header closeButton={!saving} closeLabel="Tutup">
        <Modal.Title as="h2" id={titleId}>
          Upload Manual
        </Modal.Title>
      </Modal.Header>
      <form onSubmit={upload} aria-busy={saving}>
        <Modal.Body>
          {error && (
            <p className="alert alert-danger" role="alert">
              {error}
            </p>
          )}
          {uploaded ? (
            <div className="admin-manual-upload__result">
              <p role="status">File berhasil diupload. Salin URL untuk digunakan di pembaruan.</p>
              <p className="admin-manual-upload__filename">{uploaded.file_name}</p>
              <label>
                URL file
                <textarea
                  className="form-control"
                  rows={3}
                  readOnly
                  value={uploaded.image_url}
                  onFocus={(event) => event.currentTarget.select()}
                />
              </label>
              <button type="button" className="btn btn-outline-primary" onClick={copyUrl}>
                Salin URL
              </button>
              {copied && <span role="status">URL berhasil disalin.</span>}
            </div>
          ) : (
            <div className="admin-manual-upload__fields">
              <p id={hintId}>
                Satu file, maksimal 10 MB. Semua format diterima tanpa relasi ke data operasional.
              </p>
              <label>
                File
                <input
                  type="file"
                  className="form-control"
                  aria-describedby={hintId}
                  required
                  disabled={saving}
                  onChange={(event) => {
                    setFile(event.target.files?.[0] ?? null);
                    setError("");
                  }}
                />
              </label>
              <p className="admin-manual-upload__hint">
                Nama file dibuat otomatis. Berkas non-gambar disimpan sebagai .bin tanpa mengubah
                isinya.
              </p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={saving}
            onClick={onClose}
          >
            {uploaded ? "Tutup" : "Batal"}
          </button>
          {!uploaded && (
            <button type="submit" className="btn btn-primary" disabled={saving || !file}>
              {saving ? "Mengunggah..." : "Upload file"}
            </button>
          )}
        </Modal.Footer>
      </form>
    </Modal>
  );
}
