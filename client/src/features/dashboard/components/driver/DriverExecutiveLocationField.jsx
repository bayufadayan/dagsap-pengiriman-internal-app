import { MapPin } from "lucide-react";

import MySearchSelectField from "@/components/ui/MySearchSelectField";

export default function DriverExecutiveLocationField({
  label,
  id,
  mode,
  onModeChange,
  value,
  onChange,
  selectedId,
  onSelectId,
  locations = [],
  isLoading = false,
  loadError = "",
}) {
  const options = locations.map((location) => ({
    value: location.id,
    label: location.code ? `${location.name} (${location.code})` : location.name,
  }));
  const selectedOption = options.find((option) => option.value === selectedId) ?? null;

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
          <MySearchSelectField
            id={`${id}-registered`}
            showLabel={false}
            label={label}
            options={options}
            value={selectedOption}
            onChange={(option) => onSelectId(option?.value ?? "")}
            placeholder={isLoading ? "Memuat lokasi..." : `Cari ${label.toLowerCase()}...`}
            isDisabled={isLoading}
            isLoading={isLoading}
            isClearable
            menuPosition="fixed"
            maxMenuHeight={220}
          />
          {loadError && <p className="text-danger small mt-2 mb-0">{loadError}</p>}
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
