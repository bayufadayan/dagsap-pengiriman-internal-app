import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export default function DriverExecutivePhotoField({ photo, onChange, label = "Bukti foto" }) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const [errorMessage, setErrorMessage] = useState("");
  const previewUrl = useMemo(() => photo ? URL.createObjectURL(photo) : null, [photo]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleFile(event) {
    const file = event.target.files?.[0] ?? null;
    if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Gunakan foto JPG, PNG, atau WEBP.");
      event.target.value = "";
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setErrorMessage("Ukuran foto maksimal 5 MB.");
      event.target.value = "";
      return;
    }
    setErrorMessage("");
    onChange(file);
    event.target.value = "";
  }

  return (
    <div className="driver-executive-modal__photo-field">
      <span className="form-label fw-semibold">{label} <span className="text-danger">*</span></span>
      <p className="text-muted small mb-2">Ambil gambar dengan kamera atau unggah JPG, PNG, WEBP.</p>
      <input ref={cameraRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={handleFile} aria-label={`Ambil ${label.toLowerCase()} dengan kamera`} />
      <input ref={galleryRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} aria-label={`Pilih ${label.toLowerCase()} dari galeri`} />
      {previewUrl ? (
        <div className="driver-executive-modal__photo-preview">
          <img src={previewUrl} alt="Pratinjau bukti foto" />
          <div>
            <strong>{photo.name}</strong>
            <small>{(photo.size / 1024 / 1024).toFixed(2)} MB</small>
            <button type="button" className="btn btn-sm btn-outline-danger mt-2" onClick={() => onChange(null)}>
              <Trash2 size={14} aria-hidden="true" /> Hapus foto
            </button>
          </div>
        </div>
      ) : (
        <div className="driver-executive-modal__photo-empty"><ImagePlus size={24} aria-hidden="true" /> Belum ada foto dipilih</div>
      )}
      {errorMessage && <p className="text-danger small mt-2 mb-0" role="alert">{errorMessage}</p>}
      <div className="d-flex flex-wrap gap-2 mt-2">
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => cameraRef.current?.click()}>
          <Camera size={15} aria-hidden="true" /> Buka kamera
        </button>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => galleryRef.current?.click()}>
          <ImagePlus size={15} aria-hidden="true" /> Pilih galeri
        </button>
      </div>
    </div>
  );
}
