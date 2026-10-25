import "./UpdatePagination.css";

export default function UpdatePagination({ pagination, onChange }) {
  if (!pagination) return null;
  const { page, totalPage, totalData } = pagination;
  return (
    <nav className="update-pagination" aria-label="Halaman pembaruan">
      <span>
        {totalData} pembaruan · Halaman {page}
        {totalPage > 0 ? ` dari ${totalPage}` : ""}
      </span>
      <div>
        <button
          type="button"
          className="btn btn-outline-secondary"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Sebelumnya
        </button>
        {page > Math.max(1, totalPage) && (
          <button type="button" className="btn btn-outline-secondary" onClick={() => onChange(1)}>
            Halaman pertama
          </button>
        )}
        <button
          type="button"
          className="btn btn-outline-secondary"
          disabled={page >= totalPage}
          onClick={() => onChange(page + 1)}
        >
          Berikutnya
        </button>
      </div>
    </nav>
  );
}
