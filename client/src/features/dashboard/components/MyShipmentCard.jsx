import "./MyShipmentCard.css";

import { AtSign, FileText, Package } from "lucide-react";
import { Link } from "react-router-dom";

import formatCreatedAt from "@/utils/formatCreatedAt";

import { getStatusDetails } from "../helper/userDashboardHelper";

export default function MyShipmentCard({ shipment, compact = false, direction = "outgoing" }) {
  const status = getStatusDetails(shipment.status);
  const items = shipment.items ?? [];
  const firstItem = items[0]?.name ?? "-";
  const otherItemCount = Math.max(items.length - 1, 0);
  const truncatedFirstItem = firstItem.length > 20 ? `${firstItem.slice(0, 20)}...` : firstItem;
  const isIncoming = direction === "incoming";
  const personLabel = isIncoming ? "Dari" : "Untuk";
  const personName = isIncoming
    ? (shipment.sender?.name ?? shipment.sender_name ?? "-")
    : (shipment.recipient?.name ?? shipment.recipient_name ?? "-");

  const locationName = isIncoming
    ? (shipment.origin_location?.name ?? shipment.origin_location ?? "-")
    : (shipment.destination_location?.name ?? shipment.destination_location ?? "-");

  return (
    <Link
      className={`my-shipment-card${compact ? " my-shipment-card--compact" : ""}`}
      to={`/shipments/${shipment.id}`}
    >
      <span className={`my-shipment-card__status my-shipment-card__status--${status.variant}`}>
        {status.label}
      </span>

      <span className="my-shipment-card__icon" aria-hidden="true">
        {shipment.category === "document" ? <FileText size={28} /> : <Package size={28} />}
      </span>

      <div className="my-shipment-card__details">
        <strong className="my-shipment-card__code">{shipment.code}</strong>

        <div className="my-shipment-card__destination">
          <span>{personLabel}</span>

          <div className="my-shipment-card__destination-content">
            <strong>{personName}</strong>
            <small>
              <AtSign size={13} />
              {locationName}
            </small>
          </div>
        </div>
      </div>

      <div className="my-shipment-card__meta">
        <time dateTime={shipment.created_at}>{formatCreatedAt(shipment.created_at)}</time>

        {items.length > 0 && (
          <span className="my-shipment-card__items">
            Isi pengiriman: <strong>{truncatedFirstItem}</strong>
            {otherItemCount > 0 && <> +{otherItemCount} lainnya</>}
            {shipment.total_quantity != null && <> ({shipment.total_quantity} Item)</>}
          </span>
        )}
      </div>
    </Link>
  );
}
