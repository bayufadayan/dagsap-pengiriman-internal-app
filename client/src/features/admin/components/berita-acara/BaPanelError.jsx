import "./BaPanelError.css";

import { CircleAlert, RotateCw } from "lucide-react";

export default function BaPanelError({ message, onRetry }) {
  return (
    <div className="ba-panel-error" role="alert">
      <span className="ba-panel-error__icon" aria-hidden="true">
        <CircleAlert size={20} />
      </span>
      <div className="ba-panel-error__content">
        <strong>Data gagal dimuat</strong>
        <p>{message || "Periksa koneksi, lalu coba lagi."}</p>
      </div>
      <button type="button" className="btn btn-outline-danger ba-panel-error__retry" onClick={onRetry}>
        <RotateCw size={16} aria-hidden="true" />
        Coba lagi
      </button>
    </div>
  );
}
