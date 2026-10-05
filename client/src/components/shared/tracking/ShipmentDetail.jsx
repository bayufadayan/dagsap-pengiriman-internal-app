import "./ShipmentDetail.css";

import { FileText, MapPin, Package } from "lucide-react";

export default function ShipmentDetail({ shipment, statusLabel }) {
  const isDocument = shipment.shipment_category === "document";

  return (
    <section className="shipment-detail" aria-labelledby="shipment-detail-title">
      <span className={`shipment-detail__status shipment-detail__status--${shipment.status}`}>
        {statusLabel}
      </span>

      <div className="shipment-detail__summary">
        <span className="shipment-detail__icon" aria-hidden="true">
          {isDocument ? <FileText size={30} /> : <Package size={30} />}
        </span>

        <div className="shipment-detail__copy">
          <small>{isDocument ? "Dokumen" : "Barang"}</small>
          <h3 id="shipment-detail-title">{shipment.code}</h3>
          <span>{shipment.item_count} item</span>
        </div>
      </div>

      <dl className="shipment-detail__people">
        <div>
          <dt>Dari</dt>
          <dd>
            <strong>{shipment.sender_name ?? "-"}</strong>
            <span>
              <MapPin size={14} aria-hidden="true" />
              {shipment.origin_location ?? "-"}
            </span>
          </dd>
        </div>

        <div>
          <dt>Kepada</dt>
          <dd>
            {
              shipment.recipient_alias 
              ? (
                <>
                <strong>{shipment.recipient_alias}</strong>
                <small>Nama asli: {shipment.recipient_name}</small>
                </>
              )
              : (
                <strong>{shipment.recipient_name ?? "-"}</strong>
              )
            }
            
            <span>
              <MapPin size={14} aria-hidden="true" />
              {shipment.destination_location ?? "-"}
            </span>
          </dd>
        </div>
      </dl>

      {shipment.notes && (
        <div className="shipment-detail__notes">
          <span>Catatan pengiriman</span>
          <p>{shipment.notes}</p>
        </div>
      )}
    </section>
  );
}
