import { LockKeyhole, X, XCircle } from "lucide-react";

import ModalShell from "@/components/shared/ModalShell";
import SectionTitle from "@/components/shared/SectionTitle";
import { safeText } from "@/utils/formatters";

import { getAllowedPhoneLastFour } from "../../utils/shipmentVerification";

export function VerifyTrackingPhoneModal({ shipment, value, setValue, onClose, onConfirm }) {
  const allowedPhoneDigits = getAllowedPhoneLastFour(shipment);
  const hasPhoneData = allowedPhoneDigits.length > 0;

  return (
    <ModalShell maxWidth={460}>
      <div className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={LockKeyhole}
              title="Verifikasi Pencarian"
              description="Masukkan 4 digit terakhir nomor telepon pengirim atau penerima."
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
            <div className="tracking-code mb-1">SHIPMENT</div>
            <div className="body-font fw-semibold" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
              {safeText(shipment?.code)}
            </div>
          </div>

          {!hasPhoneData && (
            <div
              className="body-font mb-3"
              style={{
                color: "var(--airmail-ink)",
                backgroundColor: "rgba(234, 241, 251, 0.55)",
                border: "1px solid var(--airmail-pale)",
                borderRadius: 8,
                padding: "0.75rem 0.9rem",
                fontSize: "0.8rem",
              }}
            >
              Nomor telepon belum tersimpan di data shipment. Untuk demo sementara, masukkan 0000.
            </div>
          )}

          <label className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}>
            4 Digit Nomor Telepon
          </label>

          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/\D/g, "").slice(0, 4))}
            onKeyDown={(event) => {
              if (event.key === "Enter" && value.length === 4) onConfirm();
            }}
            placeholder="••••"
            className="form-control body-font text-center fw-bold"
            style={{
              minHeight: 50,
              borderRadius: 6,
              borderColor: "var(--airmail-pale)",
              color: "var(--airmail-ink)",
              fontSize: "1.15rem",
              letterSpacing: "0.35rem",
              boxShadow: "none",
            }}
            autoFocus
          />

          <div className="d-flex flex-column flex-md-row gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
              }}
            >
              Batal
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={value.length !== 4}
              className="btn fw-semibold w-100"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
                opacity: value.length !== 4 ? 0.6 : 1,
              }}
            >
              OK
            </button>
          </div>
      </div>
    </ModalShell>
  );
}

export function WrongTrackingPhoneModal({ onRetry, onCancel }) {
  return (
    <ModalShell maxWidth={420}>
      <div className="p-3 p-md-4 text-center">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={{
              width: 54,
              height: 54,
              borderRadius: 12,
              backgroundColor: "rgba(200, 72, 42, 0.1)",
              color: "#c8482a",
            }}
          >
            <XCircle size={25} />
          </div>

          <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}>
            Nomor Telepon Salah
          </h2>

          <p className="body-font mb-4" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}>
            4 digit yang Anda masukkan tidak cocok dengan data shipment ini.
          </p>

          <div className="d-flex flex-column flex-md-row gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
              }}
            >
              Batalkan
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="btn fw-semibold w-100"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
              }}
            >
              Ulangi
            </button>
          </div>
      </div>
    </ModalShell>
  );
}

