import "./ShipmentSummary.css";

import { FileText, Package, UserRound } from "lucide-react";

export default function ShipmentSummary({
  origin,
  destination,
  shipmentCategory,
  recipient,
  recipientPrefix,
  recipientAlias,
}) {
  const recipientDisplay = recipient?.name
    ? [recipientPrefix, recipientAlias?.trim() || recipient.name].filter(Boolean).join(" ")
    : "";

  return (
    <div className="create-shipment-modal__summary">
      <div>
        <span>Dikirim dari</span>
        <strong>{origin?.name ?? "-"}</strong>
      </div>

      <div>
        <span>Menuju</span>
        <strong>{destination?.name ?? "-"}</strong>
      </div>

      <div>
        <span className="create-shipment-modal__summary-icon">
          {shipmentCategory === "document" ? <FileText size={14} /> : <Package size={14} />}
        </span>

        <strong>{shipmentCategory === "document" ? "Dokumen" : "Barang"}</strong>
      </div>

      {recipientDisplay && (
        <div>
          <span className="create-shipment-modal__summary-icon">
            <UserRound size={14} />
          </span>

          <strong>{recipientDisplay}</strong>
        </div>
      )}
    </div>
  );
}
