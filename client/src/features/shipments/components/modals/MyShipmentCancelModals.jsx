import { AlertTriangle, Loader2, PackageSearch, Trash2, X } from "lucide-react";

import ModalShell from "@/components/shared/ModalShell";
import SectionTitle from "@/components/shared/SectionTitle";
import TextAreaField from "@/components/ui/TextAreaField";
import { safeText } from "@/utils/formatters";

import { getStatusMeta } from "../../utils/shipmentMeta";

export function MyShipmentCannotCancelModal({
  shipment,
  message,
  onClose,
  onTrack,
}) {
  const statusMeta = getStatusMeta(shipment?.status);

  return (
    <ModalShell onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={AlertTriangle}
            title="Shipment Tidak Bisa Dibatalkan"
            description="Status shipment sudah melewati batas pembatalan biasa."
          />

          <button
            type="button"
            onClick={onClose}
            className="btn d-flex align-items-center justify-content-center"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1 fw-bold">
            {safeText(shipment?.code)}
          </div>
          <div
            className="body-font fw-semibold mb-1"
            style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
          >
            Status saat ini: {statusMeta.label}
          </div>
          <p
            className="body-font mb-0"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.64,
              fontSize: "0.82rem",
            }}
          >
            {message ||
              "Shipment yang sudah diproses lebih lanjut perlu ditangani lewat tracking atau komplain."}
          </p>
        </div>

        <div className="d-flex flex-column flex-md-row gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onTrack}
            className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.84rem",
            }}
          >
            <PackageSearch size={16} />
            Lihat Tracking
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function MyShipmentCancelModal({
  shipment,
  reason,
  onReasonChange,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  return (
    <ModalShell onClose={isSubmitting ? undefined : onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={Trash2}
            title="Batalkan Shipment"
            description="Shipment akan dihentikan dan tidak dilanjutkan ke proses berikutnya."
          />

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="btn d-flex align-items-center justify-content-center"
            style={{
              width: 34,
              height: 34,
              borderRadius: 6,
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              opacity: isSubmitting ? 0.5 : 1,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="tracking-row mb-3">
          <div className="tracking-code mb-1">SHIPMENT</div>
          <div
            className="body-font fw-semibold"
            style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
          >
            {safeText(shipment?.code)} · {safeText(shipment?.recipient_name)}
          </div>
        </div>

        <TextAreaField
          id="cancel-reason"
          label="Alasan Pembatalan"
          value={reason}
          disabled={isSubmitting}
          onChange={(event) => onReasonChange(event.target.value)}
          placeholder="Contoh: Barang tidak jadi dikirim / data pengiriman salah."
        />

        <div className="d-flex flex-column flex-md-row gap-2 mt-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="btn fw-semibold w-100"
            style={{
              border: "1px solid var(--airmail-pale)",
              color: "var(--airmail-ink)",
              borderRadius: 6,
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: isSubmitting ? 0.5 : 1,
            }}
          >
            Batal
          </button>

          <button
            type="button"
            disabled={isSubmitting || reason.trim().length < 3}
            onClick={onSubmit}
            className="btn fw-semibold w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              backgroundColor: "#c8482a",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 46,
              fontSize: "0.84rem",
              opacity: isSubmitting || reason.trim().length < 3 ? 0.65 : 1,
            }}
          >
            {isSubmitting ? (
              <Loader2 size={16} className="spin" />
            ) : (
              <Trash2 size={16} />
            )}
            {isSubmitting ? "Membatalkan..." : "Ya, Batalkan"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
