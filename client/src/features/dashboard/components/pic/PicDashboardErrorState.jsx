import "./PicDashboardErrorState.css";

import { CircleAlert, RefreshCw } from "lucide-react";

export default function PicDashboardErrorState({ message, onRetry }) {
  return (
    <div className="pic-dashboard-error" role="alert">
      <span className="pic-dashboard-error__icon" aria-hidden="true">
        <CircleAlert size={22} />
      </span>

      <div className="pic-dashboard-error__copy">
        <strong>Dashboard PIC tidak dapat dimuat</strong>
        <span>{message}</span>
      </div>

      <button type="button" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" />
        Coba lagi
      </button>
    </div>
  );
}
