import "./ShipmentListState.css";

import { CircleAlert, Inbox, LoaderCircle, PackageSearch, RefreshCw } from "lucide-react";

export default function ShipmentListState({
  type,
  activeTab,
  hasFilters = false,
  message,
  onRetry,
}) {
  if (type === "loading") {
    return (
      <div className="shipment-list-state" role="status">
        <span className="shipment-list-state__icon">
          <LoaderCircle className="shipment-list-state__spinner" size={22} />
        </span>

        <div>
          <strong>Memuat pengiriman</strong>

          <span>Daftar pengiriman sedang disiapkan.</span>
        </div>
      </div>
    );
  }

  if (type === "error") {
    return (
      <div className="shipment-list-state shipment-list-state--error" role="alert">
        <span className="shipment-list-state__icon">
          <CircleAlert size={22} />
        </span>

        <div>
          <strong>Pengiriman tidak dapat dimuat</strong>

          <span>{message}</span>
        </div>

        <button type="button" onClick={onRetry}>
          <RefreshCw size={15} />
          Coba lagi
        </button>
      </div>
    );
  }

  const isIncoming = activeTab === "incoming";

  return (
    <div className="shipment-list-state" role="status">
      <span className="shipment-list-state__icon">
        {isIncoming ? <Inbox size={22} /> : <PackageSearch size={22} />}
      </span>

      <div>
        <strong>
          {hasFilters
            ? "Pengiriman tidak ditemukan"
            : isIncoming
              ? "Belum ada kiriman datang"
              : "Belum ada kiriman"}
        </strong>

        <span>
          {hasFilters
            ? "Coba ubah kata kunci atau filter yang digunakan."
            : isIncoming
              ? "Kiriman yang menuju Anda akan tampil di sini."
              : "Pengiriman yang Anda buat akan tampil di sini."}
        </span>
      </div>
    </div>
  );
}
