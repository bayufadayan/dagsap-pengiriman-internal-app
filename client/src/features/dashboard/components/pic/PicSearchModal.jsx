import "./PicModal.css";
import "./PicSearchModal.css";

import { ArrowRight, Box, Inbox, PackageSearch } from "lucide-react";
import { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

import MySearchField from "@/components/ui/MySearchField";

export default function PicSearchModal({ boxes, queue, onClose }) {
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
    <Modal
      show
      centered
      size="lg"
      restoreFocus={false}
      onHide={onClose}
      className="pic-modal pic-search-modal"
    >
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
          <div className="pic-search-modal__empty">
            <PackageSearch size={24} aria-hidden="true" />
            <strong>Mulai pencarian</strong>
            <span>Cari box atau shipment yang sedang diproses di lokasi Anda.</span>
          </div>
        ) : results.length > 0 ? (
          <div className="pic-search-modal__results">
            {results.map((result) => (
              <button
                key={`${result.type}-${result.id}`}
                type="button"
                className="pic-search-modal__result"
              >
                <span className="pic-search-modal__result-icon" aria-hidden="true">
                  {result.type === "box" ? <Box size={17} /> : <Inbox size={17} />}
                </span>

                <span className="pic-search-modal__result-copy">
                  <strong>{result.code}</strong>
                  <small>{result.title}</small>
                </span>

                <span className="pic-search-modal__result-destination">
                  {result.description}
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="pic-search-modal__empty">
            <PackageSearch size={24} aria-hidden="true" />
            <strong>Data tidak ditemukan</strong>
            <span>Coba gunakan kata kunci lain.</span>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
