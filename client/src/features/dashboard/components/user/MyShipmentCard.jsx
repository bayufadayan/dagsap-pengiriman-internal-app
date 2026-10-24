import "./MyShipmentCard.css";

import { AtSign } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import formatDateTime from "@/utils/formatDateTime";

import { getStatusDetails } from "../../helper/userDashboardHelper";
import ShipmentItemsModal from "./ShipmentItemsModal";
import ShipmentItemsPreview from "./ShipmentItemsPreview";

export default function MyShipmentCard({ shipment, compact = false, direction = "outgoing" }) {
  const [isItemsOpen, setIsItemsOpen] = useState(false);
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
  const detailUrl = `/shipments/${shipment.id}`;

  function handleItemsClick(event) {
    event.stopPropagation();
    setIsItemsOpen(true);
  }

  return (
    <>
      <article className={`my-shipment-card${compact ? " my-shipment-card--compact" : ""}`}>
        <span className={`my-shipment-card__status my-shipment-card__status--${status.variant}`}>
          {status.label}
        </span>

        <ShipmentItemsPreview
          items={items}
          category={shipment.category}
          variant="myShipment"
          onClick={() => setIsItemsOpen(true)}
        />

        <div className="my-shipment-card__details">
          <strong className="my-shipment-card__code">
            <Link
              to={detailUrl}
              className="my-shipment-card__link"
              aria-label={`Lihat detail pengiriman ${shipment.code}`}
            >
              {shipment.code}
            </Link>
          </strong>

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
          <time dateTime={shipment.created_at}>{formatDateTime(shipment.created_at)}</time>

          {items.length > 0 && (
            <button
              type="button"
              className="my-shipment-card__items"
              onClick={handleItemsClick}
              aria-label={`Lihat ${items.length} item pengiriman`}
              aria-haspopup="dialog"
            >
              Isi pengiriman: <strong>{truncatedFirstItem}</strong>
              {otherItemCount > 0 && <> +{otherItemCount} lainnya</>}
              {shipment.total_quantity != null && <> ({shipment.total_quantity} Item)</>}
            </button>
          )}
        </div>
      </article>

      {isItemsOpen && <ShipmentItemsModal items={items} onClose={() => setIsItemsOpen(false)} />}
    </>
  );
}
