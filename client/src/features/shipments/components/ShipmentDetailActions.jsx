import "./ShipmentDetailActions.css";

import { CircleCheck, CircleX, Download, Eye, Printer, QrCode } from "lucide-react";
import QRCode from "qrcode";
import { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

function createQrDataUrl(code) {
  if (!code) {
    return "";
  }

  const { modules } = QRCode.create(code, {
    errorCorrectionLevel: "M",
  });

  const margin = 4;
  const size = modules.size + margin * 2;
  const cells = [];

  for (let row = 0; row < modules.size; row += 1) {
    for (let column = 0; column < modules.size; column += 1) {
      if (modules.get(row, column)) {
        cells.push(`M${column + margin} ${row + margin}h1v1h-1z`);
      }
    }
  }

  const svg = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${size} ${size}"
      width="400"
      height="400"
      shape-rendering="crispEdges"
    >
      <path fill="#fff" d="M0 0h${size}v${size}H0z"/>
      <path fill="#111" d="${cells.join("")}"/>
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export default function ShipmentDetailActions({ shipment, isSender = false }) {
  const [isQrOpen, setIsQrOpen] = useState(false);

  const qrDataUrl = useMemo(() => createQrDataUrl(shipment?.code), [shipment?.code]);

  return (
    <>
      <section className="shipment-detail-actions" aria-label="Aksi pengiriman">
        <div className="shipment-detail-actions__documents">
          <button
            type="button"
            className="shipment-detail-actions__button shipment-detail-actions__button--primary"
            disabled
            title="PDF belum tersedia"
          >
            <Download size={18} aria-hidden="true" />
            Download PDF
          </button>

          <button
            type="button"
            className="shipment-detail-actions__button"
            disabled
            title="PDF belum tersedia"
          >
            <Eye size={18} aria-hidden="true" />
            Preview PDF
          </button>

          <button
            type="button"
            className="shipment-detail-actions__button"
            disabled
            title="PDF belum tersedia"
          >
            <Printer size={18} aria-hidden="true" />
            Print PDF
          </button>
        </div>

        <div className="shipment-detail-actions__shipment">
          <button
            type="button"
            className="shipment-detail-actions__button shipment-detail-actions__button--qr"
            onClick={() => setIsQrOpen(true)}
          >
            <QrCode size={18} aria-hidden="true" />
            Buka QR Code
          </button>

          {isSender ? (
            <button
              type="button"
              className="shipment-detail-actions__button shipment-detail-actions__button--cancel"
            >
              <CircleX size={18} aria-hidden="true" />
              Batalkan Pengiriman
            </button>
          ) : (
            <button
              type="button"
              className="shipment-detail-actions__button shipment-detail-actions__button--confirm"
            >
              <CircleCheck size={18} aria-hidden="true" />
              Konfirmasi Pesanan
            </button>
          )}
        </div>
      </section>

      <Modal
        show={isQrOpen}
        onHide={() => setIsQrOpen(false)}
        centered
        className="shipment-detail-actions__qr-modal"
        aria-labelledby="shipment-qr-title"
      >
        <Modal.Header closeButton>
          <Modal.Title id="shipment-qr-title" as="h2">
            QR Code Pengiriman
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="shipment-detail-actions__qr-content">
            <img src={qrDataUrl} alt={`QR Code pengiriman ${shipment?.code}`} />

            <strong>{shipment?.code}</strong>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="shipment-detail-actions__qr-close"
            onClick={() => setIsQrOpen(false)}
          >
            Tutup
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
