import "./CourierRequestCard.css";

import { ClipboardCheck, MapPin, Package, UserRound } from "lucide-react";

export default function CourierRequestCard({ group, onOpen }) {
  const firstTwoShipments = group.shipments.slice(0, 2);
  const remainingTotal = group.shipments.length - firstTwoShipments.length;

  return (
    <article className="courier-request-card">
      <div className="courier-request-card__status">
        <Package size={13} aria-hidden="true" />
        Menunggu
      </div>

      <div className="courier-request-card__recipient">
        <span aria-hidden="true">
          <UserRound size={21} />
        </span>
        <div>
          <h3>{group.recipient?.name ?? "Penerima tanpa akun"}</h3>
          <p>{group.recipient?.department ?? "Detail penerima tidak tersedia"}</p>
        </div>
      </div>

      <div className="courier-request-card__destination">
        <MapPin size={15} aria-hidden="true" />
        <span>
          Tujuan
          <strong>{group.destinationLocation?.name ?? "-"}</strong>
        </span>
      </div>

      <ul className="courier-request-card__codes" aria-label="Kode shipment">
        {firstTwoShipments.map((shipment) => (
          <li key={shipment.id}>{shipment.code}</li>
        ))}
        {remainingTotal > 0 && <li>+{remainingTotal} shipment lain</li>}
      </ul>

      <div className="courier-request-card__footer">
        <span>
          <strong>{group.shipments.length}</strong> shipment
        </span>
        <button type="button" onClick={() => onOpen(group)}>
          <ClipboardCheck size={16} aria-hidden="true" />
          Periksa & pilih
        </button>
      </div>
    </article>
  );
}
