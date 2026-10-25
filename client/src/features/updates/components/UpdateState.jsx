import "./UpdateState.css";

export default function UpdateState({
  isLoading,
  error,
  emptyMessage = "Belum ada pembaruan SPID. Pembaruan yang diterbitkan akan muncul di sini.",
  onRetry,
}) {
  return (
    <div className="update-state" role={error ? "alert" : "status"}>
      <p>{isLoading ? "Memuat pembaruan SPID..." : error || emptyMessage}</p>
      {error && onRetry && (
        <button type="button" className="btn btn-outline-primary" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  );
}
