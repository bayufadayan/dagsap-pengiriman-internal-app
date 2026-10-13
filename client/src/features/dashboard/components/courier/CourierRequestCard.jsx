import "./CourierRequestCard.css";

import { ClipboardCheck, MapPin, Package, UserRound } from "lucide-react";

export default function CourierRequestCard({ group }) {
  const firstTwoShipments = group.shipments.slice(0, 2);
  const remainingTotal = group.shipments.length - firstTwoShipments.length;
  const assignedCount = group.shipments.filter((shipment) => shipment.bagStatus === "assigned").length;
  const acceptedCount = group.shipments.length - assignedCount;
  const groupStatus = assignedCount === 0 ? "accepted" : acceptedCount === 0 ? "assigned" : "mixed";

  return (
    <article className="courier-request-card">
      <div className={`courier-request-card__status courier-request-card__status--${groupStatus}`}>
        <Package size={13} aria-hidden="true" />
        {groupStatus === "accepted" ? "Siap diantar" : groupStatus === "assigned" ? "Belum diterima" : "Status campuran"}
      </div>

      <div className="courier-request-card__recipient">
        <span aria-hidden="true">
          <UserRound size={21} />
        </span>
        <div>
          <h3>{group.recipient?.name ?? "Penerima tanpa akun"}</h3>
          <p>{group.recipient?.alias ?? group.recipient?.phone ?? "Detail penerima tidak tersedia"}</p>
        </div>
      </div>

      <div className="courier-request-card__destination">
        <MapPin size={15} aria-hidden="true" />
        <span>
          Tujuan
          <strong>{group.destinationLocation?.name ?? "-"}</strong>
        </span>
      </div>

      <ul className="courier-request-card__codes" aria-label="Kode dan status shipment">
        {firstTwoShipments.map((shipment) => (
          <li key={shipment.id}>
            <span>{shipment.code}</span>
            <small>{shipment.bagStatus === "accepted" ? "Diterima" : "Belum diterima"}</small>
          </li>
        ))}
        {remainingTotal > 0 && <li>+{remainingTotal} shipment lain</li>}
      </ul>

      <div className="courier-request-card__footer">
        <span>
          <strong>{group.shipments.length}</strong> shipment
        </span>
        <button type="button" disabled title="Aksi kurir tersedia pada tahap berikutnya">
          <ClipboardCheck size={16} aria-hidden="true" />
          Periksa & pilih
        </button>
      </div>
    </article>
  );
}
