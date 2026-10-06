import "./ShipmentDetailHighlight.css";

import { useState } from "react";

import { getStatusDetails } from "@/features/dashboard/helper/userDashboardHelper";

import getHighlightVariant from "../../helper/getHighlightVariant";

export default function ShipmentDetailHighlight({ shipment, isSender = false }) {
  const [isDetailExpanded, setIsDetailExpanded] = useState(false);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const status = getStatusDetails(shipment.status);
  const highlightVariant = getHighlightVariant(status.variant);
  const title = shipment.latest_tracking?.title ?? status.label;
  const description =
    shipment.latest_tracking?.description ?? "Informasi terbaru pengiriman belum tersedia.";
  const recipientName = shipment.recipient?.alias || shipment.recipient?.name || "-";
  const shipmentNote = shipment.notes?.trim() || "";

  return (
    <section
      className={`shipment-detail-highlight shipment-detail-highlight--${highlightVariant}`}
      aria-labelledby="shipment-detail-highlight-title"
      data-details-expanded={isDetailExpanded}
      data-summary-expanded={isSummaryExpanded}
    >
      <div className="shipment-detail-highlight__main">
        <p className="shipment-detail-highlight__status">{status.label}</p>

        <h2 id="shipment-detail-highlight-title" className="shipment-detail-highlight__title">
          {title}
        </h2>

        <p className="shipment-detail-highlight__description">{description}</p>

        <div className="shipment-detail-highlight__details">
          <button
            className="shipment-detail-highlight__toggle"
            type="button"
            aria-expanded={isDetailExpanded}
            aria-controls="shipment-detail-highlight-details"
            onClick={() => setIsDetailExpanded((current) => !current)}
          >
            Detail pengiriman
            <span className="shipment-detail-highlight__toggle-arrow" aria-hidden="true" />
          </button>

          <div
            id="shipment-detail-highlight-details"
            className="shipment-detail-highlight__details-grid"
            data-expanded={isDetailExpanded}
          >
            <dl className="shipment-detail-highlight__detail-list">
              <div className="shipment-detail-highlight__detail">
                <dt>Dari</dt>

                <dd>
                  {shipment.sender?.name ?? "-"}
                  {isSender && (
                    <span className="shipment-detail-highlight__detail-note"> (Anda)</span>
                  )}
                </dd>
              </div>
              <div className="shipment-detail-highlight__detail">
                <dt>Ke</dt>
                <dd>
                  {recipientName}

                  {shipment.recipient?.alias && shipment.recipient?.name && (
                    <span className="shipment-detail-highlight__detail-alias">
                      Nama asli: {shipment.recipient.name}
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <dl className="shipment-detail-highlight__detail-list">
              <div className="shipment-detail-highlight__detail">
                <dt>Asal</dt>
                <dd>{shipment.origin_location?.name ?? "-"}</dd>
              </div>
              <div className="shipment-detail-highlight__detail">
                <dt>Tujuan</dt>
                <dd>{shipment.destination_location?.name ?? "-"}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="shipment-detail-highlight__side">
        <button
          className="shipment-detail-highlight__toggle"
          type="button"
          aria-expanded={isSummaryExpanded}
          aria-controls="shipment-detail-highlight-summary"
          onClick={() => setIsSummaryExpanded((current) => !current)}
        >
          Ringkasan pengiriman
          <span className="shipment-detail-highlight__toggle-arrow" aria-hidden="true" />
        </button>

        <div
          id="shipment-detail-highlight-summary"
          className="shipment-detail-highlight__summary"
          data-expanded={isSummaryExpanded}
        >
          <dl className="shipment-detail-highlight__summary-meta">
            <div>
              <dt>Lokasi terakhir</dt>
              <dd>{shipment.current_location?.name ?? "-"}</dd>
            </div>
            <div>
              <dt>Kategori</dt>
              <dd>{shipment.shipment_category === "document" ? "Dokumen" : "Barang"}</dd>
            </div>
            <div>
              <dt>Jumlah item</dt>
              <dd>{shipment.item_count ?? 0}</dd>
            </div>
          </dl>

          {shipmentNote ? (
            <a
              className="shipment-detail-highlight__summary-note shipment-detail-highlight__summary-note--link"
              href="#shipment-note"
              title="Lihat catatan lengkap"
            >
              <span className="shipment-detail-highlight__summary-note-text">
                <strong>Catatan:</strong> {shipmentNote}
              </span>
            </a>
          ) : (
            <p className="shipment-detail-highlight__summary-note">
              <span className="shipment-detail-highlight__summary-note-text">
                <strong>Catatan:</strong> Tidak ada catatan.
              </span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
