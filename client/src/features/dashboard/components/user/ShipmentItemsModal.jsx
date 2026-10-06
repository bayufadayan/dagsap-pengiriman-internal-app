import "./ShipmentItemsModal.css";

import { ArrowLeft, FileText, ImageOff, Package, X } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

function getItemName(item) {
  return item?.name ?? item?.item_name ?? "Item tanpa nama";
}

function getItemImage(item) {
  return item?.image_url ?? item?.img_item_url ?? null;
}

export default function ShipmentItemsModal({ items = [], onClose }) {
  const [selectedItem, setSelectedItem] = useState(null);

  function handleClose() {
    setSelectedItem(null);
    onClose();
  }

  return (
    <Modal
      show
      onHide={handleClose}
      centered
      scrollable
      size="lg"
      restoreFocus={false}
      className="shipment-items-modal"
      aria-labelledby="shipment-items-modal-title"
    >
      <Modal.Header closeButton closeLabel="Tutup daftar item">
        <div>
          <Modal.Title id="shipment-items-modal-title" as="h2">
            Isi pengiriman
          </Modal.Title>

          <p className="shipment-items-modal__subtitle">
            {items.length} item dalam pengiriman ini.
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        {items.length === 0 ? (
          <div className="shipment-items-modal__empty" role="status">
            <Package size={24} aria-hidden="true" />

            <div>
              <strong>Belum ada item</strong>
              <span>Daftar item pengiriman masih kosong.</span>
            </div>
          </div>
        ) : (
          <div
            className={`shipment-items-modal__layout ${
              selectedItem ? "shipment-items-modal__layout--detail-open" : ""
            }`}
          >
            <div className="shipment-items-modal__list-panel">
              <ul className="shipment-items-modal__list" aria-label="Daftar item pengiriman">
                {items.map((item, index) => {
                  const name = getItemName(item);
                  const image = getItemImage(item);
                  const itemKey = item.id ?? `${name}-${index}`;
                  const isSelected = selectedItem === item;

                  return (
                    <li key={itemKey}>
                      <button
                        type="button"
                        className={`shipment-items-modal__item ${
                          isSelected ? "shipment-items-modal__item--active" : ""
                        }`}
                        onClick={() => setSelectedItem(item)}
                        aria-pressed={isSelected}
                      >
                        <span className="shipment-items-modal__thumbnail">
                          {image ? (
                            <img src={image} alt="" />
                          ) : (
                            <Package size={20} aria-hidden="true" />
                          )}
                        </span>

                        <span className="shipment-items-modal__item-copy">
                          <strong>{name}</strong>

                          <small>
                            {item.quantity ? `${item.quantity} item` : `Item ${index + 1}`}
                          </small>
                        </span>

                        <span className="shipment-items-modal__item-action">Detail</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <aside className="shipment-items-modal__detail" aria-hidden={!selectedItem}>
              {selectedItem && (
                <>
                  <div className="shipment-items-modal__detail-header">
                    <button
                      type="button"
                      className="shipment-items-modal__back"
                      onClick={() => setSelectedItem(null)}
                      aria-label="Kembali ke daftar item"
                    >
                      <ArrowLeft size={18} aria-hidden="true" />
                      <span>Kembali</span>
                    </button>

                    <button
                      type="button"
                      className="shipment-items-modal__detail-close"
                      onClick={() => setSelectedItem(null)}
                      aria-label="Tutup detail item"
                    >
                      <X size={19} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="shipment-items-modal__image">
                    {getItemImage(selectedItem) ? (
                      <img
                        src={getItemImage(selectedItem)}
                        alt={`Foto ${getItemName(selectedItem)}`}
                      />
                    ) : (
                      <div className="shipment-items-modal__image-empty">
                        <ImageOff size={34} aria-hidden="true" />
                        <span>Tidak ada foto item</span>
                      </div>
                    )}
                  </div>

                  <div className="shipment-items-modal__detail-content">
                    <div className="shipment-items-modal__detail-title">
                      <span className="shipment-items-modal__detail-icon">
                        <FileText size={18} aria-hidden="true" />
                      </span>

                      <div>
                        <span>Nama item</span>
                        <h3>{getItemName(selectedItem)}</h3>
                      </div>
                    </div>

                    <dl className="shipment-items-modal__information">
                      <div>
                        <dt>Jumlah</dt>
                        <dd>{selectedItem.quantity ?? "-"}</dd>
                      </div>

                      {selectedItem.position != null && (
                        <div>
                          <dt>Urutan item</dt>
                          <dd>{selectedItem.position}</dd>
                        </div>
                      )}

                      <div className="shipment-items-modal__description">
                        <dt>Deskripsi</dt>
                        <dd>
                          {selectedItem.description?.trim() ||
                            "Tidak ada deskripsi untuk item ini."}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </>
              )}
            </aside>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button type="button" className="shipment-items-modal__close" onClick={handleClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
