import "./ShipmentRoutePicker.css";

import { ArrowRight, Pencil, X } from "lucide-react";

import ShipmentLocationSelect from "./ShipmentLocationSelect";

export default function ShipmentRoutePicker({
  origin,
  destination,
  isOriginEditable,
  onOriginEdit,
  onOriginChange,
  onDestinationChange,
}) {
  return (
    <div className="create-shipment-modal__route">
      <div className="create-shipment-modal__route-rail" aria-hidden="true">
        <span className="create-shipment-modal__route-origin">
          <ArrowRight size={18} strokeWidth={2.5}/>
        </span>

        <i />

        <span className="create-shipment-modal__route-destination" />
      </div>

      <div className="create-shipment-modal__route-fields">
        <div className="create-shipment-modal__route-row">
          <div className="create-shipment-modal__route-field">
            <span>Dikirim dari</span>

            {isOriginEditable ? (
              <ShipmentLocationSelect
                value={origin}
                onChange={onOriginChange}
                placeholder="Cari lokasi asal..."
              />
            ) : (
              <strong>{origin?.name ?? "Lokasi belum tersedia"}</strong>
            )}
          </div>

          <button
            type="button"
            className="create-shipment-modal__route-edit"
            aria-label={isOriginEditable ? "Selesai mengubah lokasi asal" : "Ubah lokasi asal"}
            onClick={onOriginEdit}
          >
            {isOriginEditable ? <X size={16} /> : <Pencil size={15} />}
          </button>
        </div>

        <div className="create-shipment-modal__route-divider" />

        <div className="create-shipment-modal__route-row">
          <div className="create-shipment-modal__route-field">
            <span>Lokasi tujuan</span>

            <ShipmentLocationSelect
              value={destination}
              onChange={onDestinationChange}
              placeholder="Mau kirim ke mana?"
              disabledLocationId={origin?.id}
              disabledLocationLabel="Lokasi Anda"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
