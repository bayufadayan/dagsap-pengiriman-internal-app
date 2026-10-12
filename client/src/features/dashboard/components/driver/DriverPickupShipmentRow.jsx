import "./DriverPickupModal.css";

import { MapPin } from "lucide-react";

export default function DriverPickupShipmentRow({ shipment, checked, onToggle, disabled }) {
  return (
    <label className={"driver-pickup-shipment" + (checked ? " driver-pickup-shipment--checked" : "")}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={() => onToggle(shipment.id)}
        aria-label={"Bawa shipment " + shipment.code}
      />
      <span className="driver-pickup-shipment__main">
        <span className="driver-pickup-shipment__top">
          <strong>{shipment.code}</strong>
          <small>{shipment.category === "document" ? "Dokumen" : "Barang"}</small>
        </span>
        <span className="driver-pickup-shipment__people">
          <span><small>Pengirim</small><strong>{shipment.sender?.name ?? "-"}</strong></span>
          <span><small>Penerima</small><strong>{shipment.recipient?.name ?? "-"}</strong></span>
        </span>
        <span className="driver-pickup-shipment__route">
          <MapPin size={13} /> {shipment.origin_location?.name ?? "-"} → {shipment.destination_location?.name ?? "-"}
        </span>
      </span>
    </label>
  );
}
