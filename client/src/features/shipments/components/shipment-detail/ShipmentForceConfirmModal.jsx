import "./ShipmentForceConfirmModal.css";

import { Camera, CircleAlert, ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

import useToast from "@/components/ui/toast/useToast";

export default function ShipmentForceConfirmModal({
  shipmentCode,
  initialNotes = "",
  onClose,
  onConfirm,
  onSuccess,
}) {
  const { showToast } = useToast();
  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [notes, setNotes] = useState(initialNotes);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!file) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];
    event.target.value = "";

    if (!selectedFile) {
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
      setErrorMessage("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }

    setFile(selectedFile);
    setErrorMessage("");
  }

  function handleClose() {
    if (!isSubmitting) {
      onClose?.();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!file || isSubmitting) {
      setErrorMessage("Pilih atau ambil foto bukti penerimaan terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await onConfirm({ file, notes: notes.trim() });
      showToast({
        message: "Pengiriman berhasil dikonfirmasi dengan bukti foto.",
        variant: "success",
      });
      onClose?.();
      onSuccess?.();
    } catch (error) {
      const message =
        error.response?.data?.message ??
        error.message ??
        "Konfirmasi dengan bukti foto gagal. Silakan coba lagi.";
      setErrorMessage(message);
      showToast({ message, variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      show
      centered
      onHide={handleClose}
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      className="shipment-force-confirm-modal"
      aria-labelledby="shipment-force-confirm-title"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup konfirmasi dengan bukti">
        <Modal.Title id="shipment-force-confirm-title" as="h2">
          Konfirmasi dengan bukti foto
        </Modal.Title>
      </Modal.Header>

      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <p className="shipment-force-confirm-modal__description">
            Konfirmasi biasa belum dapat dilakukan untuk <strong>{shipmentCode}</strong>. Jika
            kiriman benar-benar sudah diterima, lampirkan foto sebagai bukti penerimaan.
          </p>

          <div className="shipment-force-confirm-modal__notice">
            <CircleAlert size={17} aria-hidden="true" />
            <span>
              Konfirmasi ini akan menyelesaikan pengiriman meskipun alur pengirimannya belum
              sepenuhnya selesai.
            </span>
          </div>

          <div className="shipment-force-confirm-modal__field">
            <span className="shipment-force-confirm-modal__label">
              Bukti foto penerimaan <span aria-hidden="true">*</span>
            </span>
            <div className="shipment-force-confirm-modal__file-actions">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera size={17} aria-hidden="true" /> Ambil foto
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={17} aria-hidden="true" /> Pilih gambar
              </button>
            </div>
            <input
              ref={cameraInputRef}
              className="shipment-force-confirm-modal__hidden-input"
              type="file"
              accept="image/*"
              capture="environment"
              disabled={isSubmitting}
              onChange={handleFileChange}
              aria-label="Ambil foto dengan kamera belakang"
            />
            <input
              ref={fileInputRef}
              className="shipment-force-confirm-modal__hidden-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isSubmitting}
              onChange={handleFileChange}
              aria-label="Pilih gambar dari perangkat"
            />
            {file && (
              <div className="shipment-force-confirm-modal__preview">
                {previewUrl && <img src={previewUrl} alt="Pratinjau bukti penerimaan" />}
                <span title={file.name}>{file.name}</span>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setFile(null)}
                  aria-label="Hapus gambar pilihan"
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="shipment-force-confirm-modal__field">
            <label
              className="shipment-force-confirm-modal__label"
              htmlFor="shipment-force-confirm-notes"
            >
              Catatan penerimaan (opsional)
            </label>
            <textarea
              id="shipment-force-confirm-notes"
              rows={3}
              value={notes}
              disabled={isSubmitting}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Contoh: Dokumen sudah diterima langsung."
            />
          </div>

          {errorMessage && (
            <p className="shipment-force-confirm-modal__error" role="alert">
              {errorMessage}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="shipment-force-confirm-modal__back"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Kembali
          </button>
          <button
            type="submit"
            className="shipment-force-confirm-modal__confirm"
            disabled={!file || isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? "Mengirim bukti..." : "Kirim bukti & konfirmasi"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
