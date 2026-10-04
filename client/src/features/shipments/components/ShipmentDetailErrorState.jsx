import "./ShipmentDetailErrorState.css";

import { CircleAlert, RefreshCw } from "lucide-react";

export default function ShipmentDetailErrorState({ message, onRetry }) {
  return (
    <div className="shipment-detail-error-state">
      <section
        className="shipment-detail-error"
        role="alert"
        aria-labelledby="shipment-detail-error-title"
      >
        <div className="shipment-detail-error__icon" aria-hidden="true">
          <CircleAlert size={24} strokeWidth={1.8} />
        </div>

        <div className="shipment-detail-error__content">
          <h1 id="shipment-detail-error-title">Detail pengiriman belum dapat dimuat</h1>

          <p className="shipment-detail-error__message">
            {message || "Terjadi kendala saat mengambil detail pengiriman."}
          </p>

          <p className="shipment-detail-error__hint">
            Coba muat ulang data. Jika masalah masih terjadi, periksa koneksi Anda atau coba kembali
            beberapa saat lagi.
          </p>

          <button type="button" onClick={onRetry}>
            <RefreshCw size={17} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      </section>
    </div>
  );
}
