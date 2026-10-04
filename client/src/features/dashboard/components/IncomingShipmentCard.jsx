import "./IncomingShipmentCard.css";

import { Eye, FileText, MapPin, Package } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import formatCreatedAt from "@/utils/formatCreatedAt";

import { getStatusDetails } from "../helper/userDashboardHelper";
import ShipmentItemsModal from "./ShipmentItemsModal";

export default function IncomingShipmentCard({ shipment }) {
  const items = shipment.items ?? [];
  const status = getStatusDetails(shipment.status);
  const otherItemCount = Math.max(items.length - 1, 0);
  const firstItem = items[0]?.name ?? "";
  const firstItemImage = items[0]?.image_url;
  const hasMultipleItems = items.length > 1;
  const truncatedFirstItem = firstItem.length > 18 ? `${firstItem.slice(0, 18)}...` : firstItem;
  const [isItemsOpen, setIsItemsOpen] = useState(false);
  const detailUrl = `/shipments/${shipment.id}`;

  return (
    <>
      <article className="incoming-shipment-card">
        <header className="incoming-shipment-card__header">
          <button
            type="button"
            className={`incoming-shipment-card__media ${
              firstItemImage ? "incoming-shipment-card__media--with-image" : ""
            } ${hasMultipleItems ? "incoming-shipment-card__media--stacked" : ""}`}
            onClick={() => setIsItemsOpen(true)}
            aria-label={`Lihat ${items.length} item pengiriman`}
            aria-haspopup="dialog"
          >
            {firstItemImage && (
              <img className="incoming-shipment-card__thumbnail" src={firstItemImage} alt="" />
            )}

            <span className="incoming-shipment-card__category-icon" aria-hidden="true">
              {shipment.category === "document" ? (
                <FileText size={firstItemImage ? 15 : 26} />
              ) : (
                <Package size={firstItemImage ? 15 : 26} />
              )}
            </span>
          </button>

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
                onClick={() => setIsItemsOpen(true)}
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
          <Link to={detailUrl}>Lihat detail</Link>
        </footer>
      </article>

      {isItemsOpen && <ShipmentItemsModal items={items} onClose={() => setIsItemsOpen(false)} />}
    </>
  );
}
