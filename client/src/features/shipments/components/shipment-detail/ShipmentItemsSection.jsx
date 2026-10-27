import "./ShipmentItemsSection.css";

import { Download, Eye, ImageOff, Package } from "lucide-react";
import { useState } from "react";

import downloadFile from "@/utils/downloadFile";

export default function ShipmentItemsSection({ items = [], total = items.length, category }) {
  const ITEM_LIST_LIMIT = 10;
  const [isExpanded, setIsExpanded] = useState(false);
  const isCompact = items.length > 6;
  const visibleItems = isCompact && !isExpanded ? items.slice(0, ITEM_LIST_LIMIT) : items;
  const hasHiddenItems = items.length > ITEM_LIST_LIMIT;
  const countLabel = category === "document" ? `${total} dokumen` : `${total} item`;

  return (
    <section
      className={`shipment-items-section${isCompact ? " shipment-items-section--compact" : ""}`}
      aria-labelledby="shipment-items-title"
    >
      <div className="shipment-items-section__heading">
        <h2 id="shipment-items-title">Daftar {category === "document" ? "dokumen" : "barang"}</h2>
        <span>{countLabel}</span>
      </div>

      {items.length > 0 ? (
        <>
          <ul
            id="shipment-items-list"
            className={`shipment-items-section__list${
              isCompact ? " shipment-items-section__list--compact" : ""
            }`}
          >
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className={`shipment-items-section__item${
                  isCompact ? " shipment-items-section__item--compact" : ""
                }`}
              >
                <div
                  className={`shipment-items-section__thumbnail${
                    isCompact ? " shipment-items-section__thumbnail--compact" : ""
                  }`}
                >
                  {item.image_url ? (
                    <img src={item.image_url} alt="" />
                  ) : (
                    <>
                      <ImageOff size={20} aria-hidden="true" />
                      <small
                        className="text-sm-center"
                        style={{ fontSize: "10px", marginTop: "-30px" }}
                      >
                        {!isCompact && "Gambar tidak tersedia"}
                      </small>
                    </>
                  )}
                </div>

                <div className="shipment-items-section__item-content">
                  <h3 className="shipment-items-section__item-name">
                    {item.position != null && (
                      <span className="shipment-items-section__item-position">
                        #{item.position}
                      </span>
                    )}
                    {item.name}
                  </h3>

                  <p className="shipment-items-section__item-note">
                    {item.description?.trim() || `Jumlah: ${item.quantity ?? "-"}`}
                  </p>

                  {item.image_url && (
                    <div className="shipment-items-section__item-actions">
                      <a
                        className="shipment-items-section__item-view"
                        href={item.image_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Eye size={14} aria-hidden="true" />
                        Lihat
                      </a>

                      <button
                        className="shipment-items-section__item-download"
                        type="button"
                        onClick={() => downloadFile(item.image_url, `${item.name || "item"}.jpg`)}
                      >
                        <Download size={14} aria-hidden="true" />
                        Download
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {hasHiddenItems && (
            <button
              className="shipment-items-section__more"
              type="button"
              aria-expanded={isExpanded}
              aria-controls="shipment-items-list"
              onClick={() => setIsExpanded((current) => !current)}
            >
              {isExpanded
                ? "Tampilkan lebih sedikit"
                : `Tampilkan lebih banyak (${items.length - ITEM_LIST_LIMIT})`}
            </button>
          )}
        </>
      ) : (
        <div className="shipment-items-section__empty" role="status">
          <Package size={20} aria-hidden="true" />

          <span>Belum ada item pengiriman.</span>
        </div>
      )}
    </section>
  );
}
