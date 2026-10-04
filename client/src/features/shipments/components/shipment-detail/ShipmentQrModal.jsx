import "./ShipmentQrModal.css";

import { Download, Eye, Printer } from "lucide-react";
import QRCode from "qrcode";
import { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

import { downloadShipmentPdf, previewShipmentPdf, printShipmentPdf } from "../../utils/shipmentPdf";

function createQrSvg(code) {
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

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${size} ${size}"
      width="400"
      height="400"
      shape-rendering="crispEdges"
    >
      <path fill="#fff" d="M0 0h${size}v${size}H0z" />
      <path fill="#111" d="${cells.join("")}" />
    </svg>
  `;
}

export default function ShipmentQrModal({ show = false, shipment, items = [], onClose }) {
  const [pdfAction, setPdfAction] = useState(null);
  const shipmentCode = shipment?.code ?? "";
  const qrSvg = useMemo(() => createQrSvg(shipmentCode), [shipmentCode]);
  const qrDataUrl = useMemo(() => {
    if (!qrSvg) {
      return "";
    }
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`;
  }, [qrSvg]);

  const isPdfBusy = pdfAction !== null;

  async function handlePdfAction(action) {
    if (isPdfBusy) {
      return;
    }

    const payload = {
      shipment,
      items,
    };

    setPdfAction(action);

    try {
      if (action === "preview") {
        await previewShipmentPdf(payload);
        return;
      }

      if (action === "download") {
        await downloadShipmentPdf(payload);
        return;
      }

      if (action === "print") {
        await printShipmentPdf(payload);
      }
    } catch (error) {
      console.error(`PDF ${action} error:`, error);
    } finally {
      setPdfAction(null);
    }
  }

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      className="shipment-qr-modal"
      aria-labelledby="shipment-qr-title"
    >
      <Modal.Header closeButton closeLabel="Tutup QR code">
        <Modal.Title id="shipment-qr-title" as="h2">
          QR code pengiriman
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="shipment-qr-modal__content">
          {qrDataUrl ? <img src={qrDataUrl} alt={`QR code untuk ${shipmentCode}`} /> : null}

          <p>{shipmentCode}</p>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <button
          type="button"
          disabled={isPdfBusy}
          aria-busy={pdfAction === "download"}
          onClick={() => handlePdfAction("download")}
        >
          <Download size={18} aria-hidden="true" />
          Download PDF
        </button>

        <button
          type="button"
          disabled={isPdfBusy}
          aria-busy={pdfAction === "preview"}
          onClick={() => handlePdfAction("preview")}
        >
          <Eye size={18} aria-hidden="true" />
          Preview PDF
        </button>

        <button
          type="button"
          disabled={isPdfBusy}
          aria-busy={pdfAction === "print"}
          onClick={() => handlePdfAction("print")}
        >
          <Printer size={18} aria-hidden="true" />
          Print PDF
        </button>
      </Modal.Footer>
    </Modal>
  );
}
