import "./IncomingShipmentCard.css";

import { Eye, MapPin } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import formatCreatedAt from "@/utils/formatCreatedAt";

import { getStatusDetails } from "../helper/userDashboardHelper";
import ShipmentItemsModal from "./ShipmentItemsModal";
import ShipmentItemsPreview from "./ShipmentItemsPreview";

export default function IncomingShipmentCard({ shipment }) {
  const navigate = useNavigate();
  const items = shipment.items ?? [];
  const status = getStatusDetails(shipment.status);
  const otherItemCount = Math.max(items.length - 1, 0);
  const firstItem = items[0]?.name ?? "";
  const truncatedFirstItem = firstItem.length > 18 ? `${firstItem.slice(0, 18)}...` : firstItem;
  const [isItemsOpen, setIsItemsOpen] = useState(false);
  const detailUrl = `/shipments/${shipment.id}`;

  function handleCardClick(event) {
    if (event.target.closest("a, button, input, select, textarea")) {
      return;
    }

    navigate(detailUrl);
  }

  function handleCardKeyDown(event) {
    if (event.target === event.currentTarget && event.key === "Enter") {
      navigate(detailUrl);
    }
  }

  function handleItemsClick(event) {
    event.stopPropagation();
    setIsItemsOpen(true);
  }

  return (
    <>
      <article
        className="incoming-shipment-card"
        role="link"
        tabIndex={0}
        aria-label={`Lihat detail pengiriman ${shipment.code}`}
        onClick={handleCardClick}
        onKeyDown={handleCardKeyDown}
      >
        <header className="incoming-shipment-card__header">
          <ShipmentItemsPreview
            items={items}
            category={shipment.category}
            variant="incoming"
            onClick={() => setIsItemsOpen(true)}
          />

          <div className="incoming-shipment-card__identity">
            <span>{shipment.category === "document" ? "Dokumen" : "Barang"}</span>
            <h3>{shipment.code}</h3>
            <time dateTime={shipment.created_at}>
              {" "}
              Dibuat pada {formatCreatedAt(shipment.created_at)}
            </time>
          </div>
        </header>

        <div className="incoming-shipment-card__body">
          <div className="incoming-shipment-card__information">
            <div>
              <span>Dari</span>
              <strong>{shipment?.sender?.name}</strong>
              <small>
                <MapPin />
                {shipment.origin_location.name}
              </small>
            </div>
          </div>

          <div className="incoming-shipment-card__items">
            <div>
              <span>Isi pengiriman ({items.length} item)</span>
              <strong>
                {truncatedFirstItem}
                {otherItemCount > 0 && <small> +{otherItemCount} lainnya</small>}
              </strong>
            </div>
            <div className="incoming-shipment-card__item-content">
              <button
                className="incoming-shipment-card__button"
                type="button"
                onClick={handleItemsClick}
                aria-label="Lihat daftar item"
                aria-haspopup="dialog"
              >
                <Eye aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <span
          className={`incoming-shipment-card__ribbon incoming-shipment-card__ribbon--${status.variant}`}
          aria-label={`Status pengiriman: ${status.label}`}
        >
          {status.label}
        </span>
        <footer className="incoming-shipment-card__footer">
          <span>Periksa isi kiriman sebelum mengonfirmasi penerimaan.</span>
          <Link to={detailUrl} onClick={(event) => event.stopPropagation()}>
            Lihat detail
          </Link>
        </footer>
      </article>

      {isItemsOpen && <ShipmentItemsModal items={items} onClose={() => setIsItemsOpen(false)} />}
    </>
  );
}
