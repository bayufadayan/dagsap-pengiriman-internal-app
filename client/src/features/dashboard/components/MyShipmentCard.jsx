import "./MyShipmentCard.css";

import { AtSign, FileText, Package } from "lucide-react";
import { Link } from "react-router-dom";

import formatCreatedAt from "@/utils/formatCreatedAt";

import { getStatusDetails } from "../helper/userDashboardHelper";

export default function MyShipmentCard({ shipment }) {
  const status = getStatusDetails(shipment.status);

  const items = shipment.items ?? [];
  const firstItem = items[0]?.name ?? "-";
  const otherItemCount = Math.max(items.length - 1, 0);

  const truncatedFirstItem = firstItem.length > 20 ? `${firstItem.slice(0, 20)}...` : firstItem;

  return (
    <Link className="my-shipment-card" to={`/shipments/${shipment.id}`}>
      <span className={`my-shipment-card__status my-shipment-card__status--${status.variant}`}>
        {status.label}
      </span>

      <span className="my-shipment-card__icon" aria-hidden="true">
        {shipment.category === "document" ? <FileText size={28} /> : <Package size={28} />}
      </span>

      <div className="my-shipment-card__details">
        <strong className="my-shipment-card__code">{shipment.code}</strong>

        <div className="my-shipment-card__destination">
          <span>Untuk</span>

          <div className="my-shipment-card__destination-content">
            <strong>{shipment.recipient?.name ?? "-"}</strong>

            <small>
              <AtSign size={13} />{shipment.destination_location?.name ?? "-"}
            </small>
          </div>
        </div>
      </div>

      <div className="my-shipment-card__meta">
        <time dateTime={shipment.created_at}>{formatCreatedAt(shipment.created_at)}</time>

        <span className="my-shipment-card__items">
          Isi pengiriman: <strong>{truncatedFirstItem}</strong>
          {otherItemCount > 0 && <> +{otherItemCount} lainnya</>} ({shipment.total_quantity} Item)
        </span>
      </div>
    </Link>
  );
}
