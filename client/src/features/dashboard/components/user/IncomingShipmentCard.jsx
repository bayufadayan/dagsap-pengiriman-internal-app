import "./IncomingShipmentCard.css";

import { CircleDot, Eye, MapPin } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import ShipmentConfirmModal from "@/features/shipments/components/shipment-detail/ShipmentConfirmModal";
import ShipmentForceConfirmModal from "@/features/shipments/components/shipment-detail/ShipmentForceConfirmModal";
import formatDateTime from "@/utils/formatDateTime";
import truncateWords from "@/utils/truncateWords";

import { getStatusDetails } from "../../helper/userDashboardHelper";
import ShipmentItemsModal from "./ShipmentItemsModal";
import ShipmentItemsPreview from "./ShipmentItemsPreview";

export default function IncomingShipmentCard({
  shipment,
  onConfirmReceipt,
  onForceConfirmReceipt,
  onReceiptConfirmed,
}) {
  const navigate = useNavigate();
  const items = shipment.items ?? [];
  const status = getStatusDetails(shipment.status);
  const otherItemCount = Math.max(items.length - 1, 0);
  const firstItem = items[0]?.name ?? "";
  const truncatedFirstItem = firstItem.length > 18 ? `${firstItem.slice(0, 18)}...` : firstItem;
  const [isItemsOpen, setIsItemsOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isForceConfirmOpen, setIsForceConfirmOpen] = useState(false);
  const [forceConfirmNotes, setForceConfirmNotes] = useState("");
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const detailUrl = `/shipments/${shipment.id}`;
  const canConfirmReceipt = shipment.can_confirm_receipt && !hasConfirmed;
  const nextStep = shipment.tracking_preview?.next_step;
  const footerTitle = canConfirmReceipt
    ? "Siap dikonfirmasi"
    : (nextStep?.title ?? "Perkembangan kiriman");
  const footerDescription = canConfirmReceipt
    ? "Periksa isi kiriman sebelum mengonfirmasi penerimaan."
    : (nextStep?.description ??
      "Lihat detail untuk mengetahui perkembangan kiriman.");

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

  function handleConfirmClick(event) {
    event.stopPropagation();
    setIsConfirmOpen(true);
  }

  async function handleConfirmReceipt(payload) {
    await onConfirmReceipt(shipment.id, payload);
    setHasConfirmed(true);
  }

  async function handleForceConfirmReceipt(payload) {
    await onForceConfirmReceipt(shipment.id, payload);
    setHasConfirmed(true);
  }

  function handleOpenForceConfirm(notes) {
    setForceConfirmNotes(notes);
    setIsConfirmOpen(false);
    setIsForceConfirmOpen(true);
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
              Dibuat pada {formatDateTime(shipment.created_at)}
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
          <div className="incoming-shipment-card__footer-message">
            <CircleDot aria-hidden="true" />
            <span>
              <strong>{footerTitle}</strong>
              <small aria-label={footerDescription} title={footerDescription}>
                {truncateWords(footerDescription, 7)}
              </small>
            </span>
          </div>
          {canConfirmReceipt ? (
            <button
              type="button"
              className="incoming-shipment-card__footer-action"
              onClick={handleConfirmClick}
              aria-haspopup="dialog"
              style={{ backgroundColor: "#17615b" }}
            >
              Konfirmasi
            </button>
          ) : (
            <Link
              className="incoming-shipment-card__footer-action"
              to={detailUrl}
              onClick={(event) => event.stopPropagation()}
            >
              Lihat detail
            </Link>
          )}
        </footer>
      </article>

      {isItemsOpen && <ShipmentItemsModal items={items} onClose={() => setIsItemsOpen(false)} />}

      <ShipmentConfirmModal
        show={isConfirmOpen}
        shipmentCode={shipment.code}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmReceipt}
        onForceConfirm={handleOpenForceConfirm}
        onSuccess={() => onReceiptConfirmed?.(shipment.id)}
      />

      {isForceConfirmOpen && (
        <ShipmentForceConfirmModal
          shipmentCode={shipment.code}
          initialNotes={forceConfirmNotes}
          onClose={() => setIsForceConfirmOpen(false)}
          onConfirm={handleForceConfirmReceipt}
          onSuccess={() => onReceiptConfirmed?.(shipment.id)}
        />
      )}
    </>
  );
}
