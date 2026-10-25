import "./HistoryPagination.css";

export default function HistoryPagination({ pagination, page, onChange, disabled }) {
  if (!pagination) return null;
  const { totalPage, totalData } = pagination;
  return (
    <nav className="history-pagination" aria-label="Halaman riwayat">
      <span>
        {totalData} aktivitas · Halaman {page}
        {totalPage > 0 ? ` dari ${totalPage}` : ""}
      </span>
      <div>
        <button
          className="history-button"
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Sebelumnya
        </button>
        {page > Math.max(1, totalPage) && (
          <button
            className="history-button"
            type="button"
            disabled={disabled}
            onClick={() => onChange(1)}
          >
            Halaman pertama
          </button>
        )}
        <button
          className="history-button"
          type="button"
          disabled={disabled || page >= totalPage}
          onClick={() => onChange(page + 1)}
        >
          Berikutnya
        </button>
      </div>
    </nav>
  );
}
