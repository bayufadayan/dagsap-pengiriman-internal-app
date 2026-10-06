import "./CreateShipmentStatusStep.css";

import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  Eye,
  LoaderCircle,
  Plus,
  RefreshCw,
} from "lucide-react";

const PENDING_COPY = {
  preparing: {
    title: "Menyiapkan pengiriman",
    description: "Data pengiriman sedang diperiksa sebelum dikirim.",
  },
  uploading: {
    title: "Mengunggah foto item",
    description: "Tunggu sebentar. Jangan tutup halaman selama proses unggah berlangsung.",
  },
  creating: {
    title: "Membuat pengiriman",
    description: "Data sedang disimpan dan kode pengiriman sedang dibuat.",
  },
};

export default function CreateShipmentStatusStep({
  status,
  shipment,
  errorMessage,
  onBack,
  onRetry,
  onViewDetail,
  onCreateAnother,
  onClose,
}) {
  const pendingContent = PENDING_COPY[status];

  if (pendingContent) {
    return (
      <section
        className="create-shipment-status create-shipment-status--pending"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <span className="create-shipment-status__icon" aria-hidden="true">
          <LoaderCircle size={30} />
        </span>

        <div className="create-shipment-status__copy">
          <h3>{pendingContent.title}</h3>
          <p>{pendingContent.description}</p>
        </div>

        <div className="create-shipment-status__activity" aria-hidden="true">
          <span />
        </div>
      </section>
    );
  }

  if (status === "success") {
    return (
      <section
        className="create-shipment-status create-shipment-status--success"
        role="status"
        aria-live="polite"
      >
        <span className="create-shipment-status__icon" aria-hidden="true">
          <CircleCheck size={32} />
        </span>

        <div className="create-shipment-status__copy">
          <h3>Pengiriman berhasil dibuat</h3>
          <p>
            {shipment?.code
              ? `Pengiriman ${shipment.code} sudah tercatat dan siap dipantau.`
              : "Pengiriman sudah tercatat dan siap dipantau."}
          </p>
        </div>

        {shipment?.code && (
          <div className="create-shipment-status__reference">
            <span>Kode pengiriman</span>
            <strong>{shipment.code}</strong>
          </div>
        )}

        <div className="create-shipment-status__actions">
          <button
            type="button"
            className="create-shipment-status__button create-shipment-status__button--primary"
            disabled={!shipment?.id}
            autoFocus={Boolean(shipment?.id)}
            onClick={onViewDetail}
          >
            <Eye size={17} aria-hidden="true" />
            Lihat Detail
          </button>

          <button
            type="button"
            className="create-shipment-status__button create-shipment-status__button--secondary"
            onClick={onCreateAnother}
          >
            <Plus size={17} aria-hidden="true" />
            Buat Pengiriman Lain
          </button>

          <button
            type="button"
            className="create-shipment-status__button create-shipment-status__button--quiet"
            onClick={onClose}
          >
            Keluar
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className="create-shipment-status create-shipment-status--error"
      role="alert"
    >
      <span className="create-shipment-status__icon" aria-hidden="true">
        <CircleAlert size={32} />
      </span>

      <div className="create-shipment-status__copy">
        <h3>Pengiriman belum berhasil dibuat</h3>
        <p>{errorMessage || "Terjadi kendala saat membuat pengiriman. Silakan coba lagi."}</p>
      </div>

      <div className="create-shipment-status__actions create-shipment-status__actions--error">
        <button
          type="button"
          className="create-shipment-status__button create-shipment-status__button--secondary"
          onClick={onBack}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Kembali ke Data
        </button>

        <button
          type="button"
          className="create-shipment-status__button create-shipment-status__button--primary"
          autoFocus
          onClick={onRetry}
        >
          <RefreshCw size={17} aria-hidden="true" />
          Coba Lagi
        </button>
      </div>
    </section>
  );
}
