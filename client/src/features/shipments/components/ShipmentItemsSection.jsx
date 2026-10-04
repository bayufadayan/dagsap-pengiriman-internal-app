import "./ShipmentItemsSection.css";

import { Download, Eye, ImageOff, Package } from "lucide-react";

import handleDownload from "@/utils/download";

export default function ShipmentItemsSection({ items = [], total = items.length }) {
  return (
    <section className="shipment-items-section" aria-labelledby="shipment-items-title">
      <div className="shipment-items-section__heading">
        <h2 id="shipment-items-title">Isi pengiriman</h2>

        <span>{total} item</span>
      </div>

      {items.length > 0 ? (
        <ul className="shipment-items-section__list">
          {items.map((item) => (
            <li key={item.id} className="shipment-items-section__item">
              <div className="shipment-items-section__thumbnail">
                {item.img_item_url ? (
                  <img src={item.img_item_url} alt="" />
                ) : (
                  <ImageOff size={20} aria-hidden="true" />
                )}
              </div>

              <div className="shipment-items-section__content">
                <h3>{item.item_name}</h3>

                <p>{item.description?.trim() || `Jumlah: ${item.quantity ?? "-"}`}</p>

                {item.img_item_url && (
                  <div className="shipment-items-section__actions">
                    <a
                      className="shipment-items-section__view"
                      href={item.img_item_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Eye size={13} aria-hidden="true" />
                      Lihat
                    </a>

                    <button
                      type="button"
                      className="shipment-items-section__download"
                      onClick={() =>
                        handleDownload(item.img_item_url, `${item.item_name || "item"}.jpg`)
                      }
                    >
                      <Download size={13} aria-hidden="true" />
                      Download
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="shipment-items-section__empty" role="status">
          <Package size={20} aria-hidden="true" />
          <span>Belum ada item pengiriman.</span>
        </div>
      )}
    </section>
  );
}
