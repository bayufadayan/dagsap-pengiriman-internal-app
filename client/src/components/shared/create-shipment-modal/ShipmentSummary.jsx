import { FileText, Package, UserRound } from "lucide-react";

export default function ShipmentSummary({
  origin,
  destination,
  shipmentCategory,
  recipient,
  recipientPrefix,
  recipientAlias,
}) {
  const recipientDisplay = recipient?.trim()
    ? [recipientPrefix, recipientAlias?.trim() || recipient.trim()].filter(Boolean).join(" ")
    : "";

  return (
    <div className="create-shipment-modal__summary">
      <div>
        <span>Dikirim dari</span>
        <strong>{origin || "-"}</strong>
      </div>

      <div>
        <span>Menuju</span>
        <strong>{destination || "-"}</strong>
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
