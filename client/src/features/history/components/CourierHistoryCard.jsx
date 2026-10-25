import "./CourierHistoryCard.css";

import { PackageCheck } from "lucide-react";

import formatDateTime from "@/utils/formatDateTime";

import HistoryProof from "./HistoryProof";

export default function CourierHistoryCard({ row, onOpen }) {
  return (
    <article className="courier-history-card">
      <span className="courier-history-card__status">
        <PackageCheck size={14} aria-hidden="true" />
        Diserahkan
      </span>
      <h3>{row.recipient?.name ?? "Penerima tidak tersedia"}</h3>
      <p className="courier-history-card__code">{row.code}</p>
      <time dateTime={row.delivered_at ?? undefined}>
        {formatDateTime(row.delivered_at, { type: "time" })}
      </time>
      <HistoryProof proof={row.delivery_proof} label={`penyerahan ${row.code}`} compact />
      <button
        type="button"
        className="history-button"
        onClick={() => onOpen(row)}
        aria-label={`Lihat detail pengantaran ${row.code}`}
      >
        Lihat detail
      </button>
    </article>
  );
}
