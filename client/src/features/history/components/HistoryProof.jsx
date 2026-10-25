import "./HistoryProof.css";

import { useState } from "react";

import { resolveHistoryMediaUrl } from "../helper/historyHelper";

export default function HistoryProof({ proof, label, compact = false }) {
  const [failedUrl, setFailedUrl] = useState("");
  const url = resolveHistoryMediaUrl(
    proof?.file_url,
    import.meta.env.VITE_API_BASE_URL,
    window.location.origin,
  );
  if (!url) return <p className="history-proof__fallback">Bukti foto tidak tersedia</p>;
  return (
    <div className={`history-proof${compact ? " history-proof--compact" : ""}`}>
      {failedUrl === url ? (
        <p className="history-proof__fallback" role="status">
          Foto gagal ditampilkan. Anda dapat mencoba membukanya di tab baru.
        </p>
      ) : (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Lihat foto ukuran penuh: ${label}`}
        >
          <img src={url} alt={`Bukti ${label}`} loading="lazy" onError={() => setFailedUrl(url)} />
        </a>
      )}
      {(!compact || failedUrl === url) && (
        <a className="history-button" href={url} target="_blank" rel="noopener noreferrer">
          Buka foto ukuran penuh
        </a>
      )}
    </div>
  );
}
