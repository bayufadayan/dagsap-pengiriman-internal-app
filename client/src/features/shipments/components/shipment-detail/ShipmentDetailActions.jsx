import "./ShipmentDetailActions.css";

import { CircleCheck, CircleX, Download, Eye, Printer, QrCode, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { downloadShipmentPdf, previewShipmentPdf, printShipmentPdf } from "../../utils/shipmentPdf";
import PrintCautionModal from "./PrintCautionModal";
import ShipmentCancelModal from "./ShipmentCancelModal";
import ShipmentConfirmModal from "./ShipmentConfirmModal";
import ShipmentForceConfirmModal from "./ShipmentForceConfirmModal";
import ShipmentQrModal from "./ShipmentQrModal";

export default function ShipmentDetailActions({
  shipment,
  items = [],
  isSender = false,
  isRecipient = false,
  onCancel,
  onConfirm,
  onForceConfirm,
  onSuccess,
}) {
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isForceConfirmOpen, setIsForceConfirmOpen] = useState(false);
  const [forceConfirmNotes, setForceConfirmNotes] = useState("");
  const [pdfAction, setPdfAction] = useState(null);
  const [isRouteDisabledPrint, setIsRouteDisabledPrint] = useState(false);
  const originCode = shipment.origin_location?.code;
  const destinationCode = shipment.destination_location?.code;
  const isRestrictedRoute =
    (originCode === "STL" && destinationCode === "GW") ||
    (originCode === "GW" && destinationCode === "STL");
  // const isPdfBusy = pdfAction !== null;
  const isPdfBusy = false;
  const canUpdateShipment =
    !shipment.confirmed_at && !["delivered", "completed", "cancelled"].includes(shipment.status);

  function handleOpenForceConfirm(notes) {
    setForceConfirmNotes(notes);
    setIsConfirmOpen(false);
    setIsForceConfirmOpen(true);
  }

  async function handlePdfAction(action) {
    if (isRestrictedRoute) {
      setIsRouteDisabledPrint(true);
      return;
    }

    if (isPdfBusy) {
      return;
    }

    const payload = {
      shipment,
      items,
    };

    setPdfAction(action);

    try {
      if (action === "download") {
        await downloadShipmentPdf(payload);
        return;
      }

      if (action === "preview") {
        await previewShipmentPdf(payload);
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
    <>
      {isRestrictedRoute && (
        <div className="shipment-detail-actions__notice">
          <span className="shipment-detail-actions__notice-icon">
            <TriangleAlert size={18} aria-hidden="true" />
          </span>
          <p>
            Mohon maaf, sesuai kebijakan terbaru, untuk pengiriman dari{" "}
            <strong>{shipment.origin_location.name}</strong> ke{" "}
            <strong>{shipment.destination_location.name}</strong>, mohon tulis nomor pengiriman
            secara manual pada map dengan jelas agar mudah dibaca oleh driver dan PIC.
          </p>
        </div>
      )}
      <section className="shipment-detail-actions" aria-label="Aksi dokumen dan QR code pengiriman">
        <div className="shipment-detail-actions__pdf-actions">
          <div className="shipment-detail-actions__pdf-action-list">
            <button
              className="shipment-detail-actions__pdf-action shipment-detail-actions__pdf-action--download"
              type="button"
              disabled={isPdfBusy}
              aria-busy={pdfAction === "download"}
              onClick={() => handlePdfAction("download")}
            >
              <Download size={18} aria-hidden="true" />
              Download PDF
            </button>

            <button
              className="shipment-detail-actions__pdf-action shipment-detail-actions__pdf-action--preview"
              type="button"
              disabled={isPdfBusy}
              aria-busy={pdfAction === "preview"}
              onClick={() => handlePdfAction("preview")}
            >
              <Eye size={18} aria-hidden="true" />
              Preview PDF
            </button>

            <button
              className="shipment-detail-actions__pdf-action shipment-detail-actions__pdf-action--print"
              type="button"
              disabled={isPdfBusy}
              aria-busy={pdfAction === "print"}
              onClick={() => handlePdfAction("print")}
            >
              <Printer size={18} aria-hidden="true" />
              Print PDF
            </button>
          </div>
        </div>

        <div className="shipment-detail-actions__secondary">
          <button
            className="shipment-detail-actions__qr"
            type="button"
            onClick={() => setIsQrOpen(true)}
          >
            <QrCode size={18} aria-hidden="true" />
            Buka QR Code
          </button>

          {isSender && canUpdateShipment ? (
            <button
              className="shipment-detail-actions__cancel"
              type="button"
              onClick={() => setIsCancelOpen(true)}
            >
              <CircleX size={18} aria-hidden="true" />
              Batalkan Pengiriman
            </button>
          ) : isRecipient && canUpdateShipment ? (
            <button
              className="shipment-detail-actions__confirm"
              type="button"
              onClick={() => setIsConfirmOpen(true)}
            >
              <CircleCheck size={18} aria-hidden="true" />
              Konfirmasi Penerimaan
            </button>
          ) : null}
        </div>
      </section>

      <ShipmentCancelModal
        show={isCancelOpen}
        shipmentCode={shipment.code}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={onCancel}
        onSuccess={onSuccess}
      />

      <ShipmentConfirmModal
        show={isConfirmOpen}
        shipmentCode={shipment.code}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={onConfirm}
        onForceConfirm={handleOpenForceConfirm}
        onSuccess={onSuccess}
      />

      {isForceConfirmOpen && (
        <ShipmentForceConfirmModal
          shipmentCode={shipment.code}
          initialNotes={forceConfirmNotes}
          onClose={() => setIsForceConfirmOpen(false)}
          onConfirm={onForceConfirm}
          onSuccess={onSuccess}
        />
      )}

      <PrintCautionModal
        show={isRouteDisabledPrint}
        shipmentCode={shipment.code}
        onClose={() => setIsRouteDisabledPrint(false)}
      />

      <ShipmentQrModal
        show={isQrOpen && !isRouteDisabledPrint}
        shipment={shipment}
        items={items}
        isRestrictedRoute={isRestrictedRoute}
        onRestrictedPdf={() => setIsRouteDisabledPrint(true)}
        onClose={() => setIsQrOpen(false)}
      />
    </>
  );
}
