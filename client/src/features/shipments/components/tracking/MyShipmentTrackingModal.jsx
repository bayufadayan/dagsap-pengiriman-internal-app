import { Loader2, PackageSearch, X, XCircle } from "lucide-react";

import ModalShell from "@/components/shared/ModalShell";
import SectionTitle from "@/components/shared/SectionTitle";
import { formatDate, safeText } from "@/utils/formatters";

import { getStatusMeta } from "../../utils/shipmentMeta";

export default function MyShipmentTrackingModal({
  shipment,
  data,
  isLoading,
  error,
  onClose,
  onRetry,
}) {
  const timeline = data?.timeline || [];

  return (
    <ModalShell maxWidth={720} onClose={onClose}>
      <div className="p-3 p-md-4">
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <SectionTitle
            icon={PackageSearch}
            title="Riwayat Tracking"
            description={safeText(shipment?.code, "Detail aktivitas shipment")}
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

        {isLoading && (
          <div className="d-flex align-items-center justify-content-center gap-2 py-5">
            <Loader2
              size={18}
              className="spin"
              color="var(--airmail-ink)"
            />
            <span
              className="body-font"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.68,
                fontSize: "0.86rem",
              }}
            >
              Memuat tracking...
            </span>
          </div>
        )}

        {!isLoading && error && (
          <div className="text-center py-4">
            <XCircle size={28} color="#c8482a" className="mb-2" />
            <p
              className="body-font fw-semibold mb-1"
              style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
            >
              Gagal memuat tracking
            </p>
            <p
              className="body-font mb-3"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.62,
                fontSize: "0.84rem",
              }}
            >
              {error}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="btn fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 42,
                padding: "0 1rem",
                fontSize: "0.84rem",
              }}
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!isLoading && !error && timeline.length === 0 && (
          <div className="text-center py-4">
            <PackageSearch
              size={28}
              color="var(--airmail-ink)"
              style={{ opacity: 0.42 }}
            />
            <p
              className="body-font mb-0 mt-2"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.62,
                fontSize: "0.84rem",
              }}
            >
              Tracking belum tersedia.
            </p>
          </div>
        )}

        {!isLoading && !error && timeline.length > 0 && (
          <div
            className="d-flex flex-column gap-2"
            style={{ maxHeight: "62vh", overflowY: "auto" }}
          >
            {timeline.map((item, index) => {
              const statusMeta = getStatusMeta(
                item.shipment_status || item.status,
              );
              const StatusIcon = statusMeta.icon;
              const actorName =
                item.actor?.name || item.actor_name || "Sistem";
              const locationName =
                item.location?.name ||
                item.toLocation?.name ||
                item.fromLocation?.name ||
                "-";

              return (
                <div
                  key={item.id || `${item.event_type}-${index}`}
                  className="tracking-row border-bottom pb-2"
                >
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 999,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                      }}
                    >
                      <StatusIcon size={16} />
                    </div>

                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                        <div
                          className="body-font fw-semibold"
                          style={{
                            color: "var(--airmail-ink)",
                            fontSize: "0.86rem",
                          }}
                        >
                          {String(
                            item.event_type || "status_changed",
                          ).replaceAll("_", " ")}
                        </div>
                        <span
                          className={`status-stamp status-stamp--${statusMeta.variant}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div
                        className="body-font"
                        style={{
                          color: "var(--airmail-ink)",
                          opacity: 0.64,
                          fontSize: "0.78rem",
                        }}
                      >
                        {safeText(item.notes, "Tidak ada catatan")} ·{" "}
                        {safeText(actorName)}
                      </div>

                      <div className="tracking-code mt-1">
                        {formatDate(item.created_at)} · {locationName}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalShell>
  );
}
