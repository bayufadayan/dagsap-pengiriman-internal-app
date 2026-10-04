import "./ShipmentPagination.css";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ShipmentPagination({ page, totalPage, disabled = false, onChange }) {
  if (totalPage <= 1) {
    return null;
  }

  return (
    <nav className="shipment-pagination" aria-label="Navigasi halaman pengiriman">
      <button
        type="button"
        disabled={page <= 1 || disabled}
        onClick={() => onChange(Math.max(1, page - 1))}
      >
        <ChevronLeft size={16} aria-hidden="true" />

        <span>Sebelumnya</span>
      </button>

      <span className="shipment-pagination__label">
        Halaman <strong>{page}</strong> dari <strong>{totalPage}</strong>
      </span>

      <button
        type="button"
        disabled={page >= totalPage || disabled}
        onClick={() => onChange(page + 1)}
      >
        <span>Berikutnya</span>

        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
