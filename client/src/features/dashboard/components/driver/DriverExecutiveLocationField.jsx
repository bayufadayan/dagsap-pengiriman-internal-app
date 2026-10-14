import { MapPin } from "lucide-react";

export default function DriverExecutiveLocationField({ label, id, mode, onModeChange, value, onChange }) {
  return (
    <div className="driver-executive-modal__location">
      <label className="form-label fw-semibold mb-2" id={`${id}-label`}>
        <MapPin size={15} aria-hidden="true" /> {label} <span className="text-danger">*</span>
      </label>
      <div className="driver-executive-modal__location-modes" role="group" aria-labelledby={`${id}-label`}>
        <label className={mode === "registered" ? "is-selected" : ""}>
          <input type="radio" name={`${id}-mode`} checked={mode === "registered"} onChange={() => onModeChange("registered")} />
          Lokasi terdaftar
        </label>
        <label className={mode === "new" ? "is-selected" : ""}>
          <input type="radio" name={`${id}-mode`} checked={mode === "new"} onChange={() => onModeChange("new")} />
          Lokasi baru
        </label>
      </div>
      {mode === "registered" ? (
        <>
          <input className="form-control" type="search" placeholder={`Cari ${label.toLowerCase()}...`} disabled />
          <div className="form-text">Pemilihan lokasi dari sistem dihubungkan pada TASK 12.</div>
        </>
      ) : (
        <input
          id={`${id}-name`}
          className="form-control"
          type="text"
          placeholder={`Nama ${label.toLowerCase()} baru`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={150}
          required
        />
      )}
    </div>
  );
}
