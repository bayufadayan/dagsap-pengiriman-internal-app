import "../DashboardModal.css";
import "./CourierDeliveryProofModal.css";
import "./CourierModalBase.css";
import "./CourierStartDeliveryModal.css";

import imageCompression from "browser-image-compression";
import { Camera, FileText, ImagePlus, Package } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

export default function CourierDeliveryProofModal({
  group,
  onClose,
  onSubmit,
  isSubmitting,
  submitError,
}) {
  const [selectedIds, setSelectedIds] = useState(() =>
    group.shipments.map((shipment) => shipment.id),
  );
  const [photo, setPhoto] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const selectAllRef = useRef(null);
  const previewUrl = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  const allSelected = selectedIds.length === group.shipments.length;
  const partlySelected = selectedIds.length > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = partlySelected;
  }, [partlySelected]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function selectPhoto(file) {
    if (!file) return;
    setErrorMessage("");
    setPhoto(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Gunakan gambar JPG, PNG, atau WEBP.");
      return;
    }
    try {
      setIsOptimizing(true);
      const optimized =
        file.size > 4 * 1024 * 1024
          ? await imageCompression(file, {
              maxSizeMB: 4,
              maxWidthOrHeight: 1920,
              useWebWorker: true,
            })
          : file;
      if (optimized.size > 5 * 1024 * 1024) {
        setErrorMessage("Ukuran gambar maksimal 5 MB. Pilih foto yang lebih kecil.");
        return;
      }
      setPhoto(optimized);
    } catch {
      setErrorMessage("Foto gagal diproses. Coba foto lain.");
    } finally {
      setIsOptimizing(false);
    }
  }

  function handleSubmit() {
    if (!photo || selectedIds.length === 0 || isOptimizing) {
      setErrorMessage("Pilih minimal satu kiriman dan satu foto bukti penyerahan.");
      return;
    }
    onSubmit(selectedIds, photo, notes.trim());
  }

  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      onHide={() => !isSubmitting && !isOptimizing && onClose()}
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      className="dashboard-modal courier-modal"
      aria-labelledby="courier-proof-title"
    >
      <Modal.Header closeButton={!isSubmitting && !isOptimizing}>
        <div>
          <Modal.Title id="courier-proof-title" as="h2">
            Bukti penyerahan
          </Modal.Title>
          <p>
            {group.recipient?.name ?? "Penerima tanpa akun"} · Pilih shipment yang sudah diserahkan.
          </p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <label className="courier-modal__select-all">
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allSelected}
            disabled={isSubmitting}
            onChange={() =>
              setSelectedIds(allSelected ? [] : group.shipments.map((shipment) => shipment.id))
            }
          />
          <span>
            <strong>Pilih semua shipment yang diterima</strong>
            <small>{group.shipments.length} shipment sedang diantar</small>
          </span>
        </label>
        <div className="courier-modal__shipment-list courier-proof__shipment-list">
          {group.shipments.map((shipment) => {
            const selected = selectedIds.includes(shipment.id);
            return (
              <label
                key={shipment.id}
                className={
                  "courier-modal__shipment" + (selected ? " courier-modal__shipment--selected" : "")
                }
              >
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={isSubmitting}
                  onChange={() =>
                    setSelectedIds((current) =>
                      selected
                        ? current.filter((id) => id !== shipment.id)
                        : [...current, shipment.id],
                    )
                  }
                />
                <span className="courier-modal__shipment-icon" aria-hidden="true">
                  {shipment.category === "document" ? (
                    <FileText size={18} />
                  ) : (
                    <Package size={18} />
                  )}
                </span>
                <span className="courier-modal__shipment-copy">
                  <strong>{shipment.code}</strong>
                  <small>{shipment.sender?.name ?? "Pengirim tidak tersedia"}</small>
                </span>
              </label>
            );
          })}
        </div>

        <div className="courier-proof__photo-actions">
          <label>
            <Camera size={18} aria-hidden="true" /> Kamera
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              disabled={isSubmitting || isOptimizing}
              onChange={(event) => {
                selectPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
          <label>
            <ImagePlus size={18} aria-hidden="true" /> Galeri
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isSubmitting || isOptimizing}
              onChange={(event) => {
                selectPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        {photo && previewUrl ? (
          <div className="courier-proof__preview">
            <img src={previewUrl} alt="Pratinjau bukti penyerahan" />
            <small>
              {photo.name} · {(photo.size / 1024 / 1024).toFixed(2)} MB
            </small>
          </div>
        ) : (
          <p className="courier-proof__photo-hint">
            Foto bukti penyerahan wajib diunggah (JPG, PNG, atau WEBP).
          </p>
        )}
        {isOptimizing && <p role="status">Menyiapkan foto...</p>}

        <label className="courier-proof__notes">
          <span>Catatan (opsional)</span>
          <textarea
            rows={3}
            maxLength={1000}
            value={notes}
            disabled={isSubmitting}
            placeholder="Contoh: diterima langsung oleh penerima"
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>
        {(errorMessage || submitError) && (
          <div className="courier-proof__error" role="alert">
            {errorMessage || submitError}
          </div>
        )}
        <p className="courier-proof__photo-hint">
          Jika memilih lebih dari satu shipment, foto yang sama dikirim untuk setiap shipment
          terpilih.
        </p>
      </Modal.Body>
      <Modal.Footer>
        <span className="courier-modal__selection-summary">{selectedIds.length} dipilih</span>
        <button
          type="button"
          className="courier-modal__secondary"
          disabled={isSubmitting || isOptimizing}
          onClick={onClose}
        >
          Batal
        </button>
        <button
          type="button"
          className="courier-modal__primary"
          disabled={isSubmitting || isOptimizing || !photo || selectedIds.length === 0}
          onClick={handleSubmit}
        >
          {isSubmitting ? "Mengunggah..." : "Simpan bukti & selesaikan"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
