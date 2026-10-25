import "./HistoryState.css";

import { History } from "lucide-react";

export default function HistoryState({
  isLoading,
  error,
  onRetry,
  emptyMessage = "Belum ada riwayat.",
  filtered = false,
}) {
  return (
    <div className="history-state" role={error ? "alert" : "status"} aria-live="polite">
      <History size={26} aria-hidden="true" />
      <strong>
        {isLoading
          ? "Memuat riwayat"
          : error
            ? "Riwayat tidak dapat dimuat"
            : filtered
              ? "Tidak ada riwayat yang cocok"
              : emptyMessage}
      </strong>
      <p>
        {isLoading
          ? "Data sedang diambil, mohon tunggu."
          : error ||
            (filtered
              ? "Ubah pencarian atau rentang tanggal untuk melihat hasil lain."
              : "Aktivitas yang sudah selesai akan tampil di sini.")}
      </p>
      {error && (
        <button type="button" className="history-button" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  );
}
