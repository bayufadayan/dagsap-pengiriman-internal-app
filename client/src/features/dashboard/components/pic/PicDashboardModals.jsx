import "./PicDashboardModals.css";

import { ArrowRight, Box, Inbox, MapPin, PackageSearch } from "lucide-react";
import { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

import MySearchField from "@/components/ui/MySearchField";

export function PicSearchModal({ boxes, queue, onClose }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) {
      return [];
    }

    const boxResults = boxes.filter((box) =>
      [box.code, box.name, box.destination_location?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );

    const shipments = [...queue.ready_for_box, ...queue.ready_to_receive];

    const shipmentResults = shipments.filter((shipment) =>
      [
        shipment.code,
        shipment.sender?.name,
        shipment.recipient?.name,
        shipment.destination_location?.name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );

    return [
      ...boxResults.map((box) => ({
        type: "box",
        id: box.id,
        code: box.code,
        title: box.name,
        description: box.destination_location?.name ?? "Tujuan belum tersedia",
      })),

      ...shipmentResults.map((shipment) => ({
        type: "shipment",
        id: shipment.id,
        code: shipment.code,
        title: shipment.recipient?.name ?? "-",
        description: shipment.destination_location?.name ?? "-",
      })),
    ];
  }, [boxes, queue, query]);

  return (
    <Modal show centered size="lg" onHide={onClose} className="pic-dashboard-modal">
      <Modal.Header closeButton>
        <Modal.Title>Cari box atau shipment</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <MySearchField
          autoFocus
          showLabel={false}
          label="Cari box atau shipment"
          placeholder="Cari kode, nama box, pengirim, penerima, atau tujuan"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        {!query.trim() ? (
          <div className="pic-dashboard-modal__empty">
            <PackageSearch size={24} />
            <strong>Mulai pencarian</strong>
            <span>Cari box atau shipment yang sedang diproses di lokasi Anda.</span>
          </div>
        ) : results.length > 0 ? (
          <div className="pic-dashboard-search-results">
            {results.map((result) => (
              <button
                key={`${result.type}-${result.id}`}
                type="button"
                className="pic-dashboard-search-result"
              >
                <span className="pic-dashboard-search-result__icon">
                  {result.type === "box" ? <Box size={17} /> : <Inbox size={17} />}
                </span>

                <span>
                  <strong>{result.code}</strong>
                  <small>{result.title}</small>
                </span>

                <span className="pic-dashboard-search-result__destination">
                  {result.description}
                  <ArrowRight size={14} />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="pic-dashboard-modal__empty">
            <PackageSearch size={24} />
            <strong>Data tidak ditemukan</strong>
            <span>Coba gunakan kata kunci lain.</span>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}

export function PicShipmentQueueModal({ queue, onClose }) {
  const [activeTab, setActiveTab] = useState("ready_for_box");

  const shipments = queue[activeTab];

  return (
    <Modal show centered size="lg" onHide={onClose} className="pic-dashboard-modal">
      <Modal.Header closeButton>
        <Modal.Title>Antrean Shipment</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="pic-dashboard-modal__tabs">
          <button
            type="button"
            className={activeTab === "ready_for_box" ? "is-active" : ""}
            onClick={() => setActiveTab("ready_for_box")}
          >
            Siap Masuk Box
            <span>{queue.summary.ready_for_box}</span>
          </button>

          <button
            type="button"
            className={activeTab === "ready_to_receive" ? "is-active" : ""}
            onClick={() => setActiveTab("ready_to_receive")}
          >
            Siap Diterima
            <span>{queue.summary.ready_to_receive}</span>
          </button>
        </div>

        <div className="pic-dashboard-queue">
          {shipments.map((shipment) => (
            <article key={shipment.id} className="pic-dashboard-queue__item">
              <div className="pic-dashboard-queue__heading">
                <div>
                  <strong>{shipment.code}</strong>
                  <span>{shipment.recipient.name}</span>
                </div>

                <span>{shipment.category === "document" ? "Dokumen" : "Barang"}</span>
              </div>

              <div className="pic-dashboard-queue__route">
                <MapPin size={14} />

                <span>{shipment.current_location.name}</span>
                <ArrowRight size={14} />
                <strong>{shipment.destination_location.name}</strong>
              </div>

              <small>
                {shipment.item_count} item · {shipment.sender.name}
              </small>
            </article>
          ))}
        </div>
      </Modal.Body>
    </Modal>
  );
}

export function PicBoxShipmentsModal({ data, onClose }) {
  return (
    <Modal show centered size="lg" onHide={onClose} className="pic-dashboard-modal">
      <Modal.Header closeButton>
        <Modal.Title>{data.box.name}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="pic-box-detail__summary">
          <div>
            <span>Kode box</span>
            <strong>{data.box.code}</strong>
          </div>

          <div>
            <span>Tujuan</span>
            <strong>{data.box.destination_location?.name ?? "-"}</strong>
          </div>

          <div>
            <span>Shipment</span>
            <strong>{data.box.shipment_count}</strong>
          </div>
        </div>

        <div className="pic-dashboard-queue">
          {data.shipments.map((shipment) => (
            <article key={shipment.id} className="pic-dashboard-queue__item">
              <div className="pic-dashboard-queue__heading">
                <div>
                  <strong>{shipment.code}</strong>
                  <span>{shipment.recipient.name}</span>
                </div>

                <span>{shipment.item_count} item</span>
              </div>

              <small>{shipment.items.map((item) => item.name).join(", ")}</small>
            </article>
          ))}
        </div>
      </Modal.Body>
    </Modal>
  );
}
