import "./ShipmentsLoadingSkeleton.css";

const skeletonCards = [1, 2, 3, 4, 5, 6];

export default function ShipmentsLoadingSkeleton({ activeTab }) {
  const isIncoming = activeTab === "incoming";

  return (
    <div
      className={`shipments-loading-skeleton${
        isIncoming ? " shipments-loading-skeleton--incoming" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="shipments-loading-skeleton__message">
        {isIncoming
          ? "Memuat daftar kiriman datang."
          : "Memuat daftar pengiriman yang Anda buat."}
      </span>

      <div className="shipments-loading-skeleton__grid" aria-hidden="true">
        {skeletonCards.map((card) => (
          <div className="shipments-loading-skeleton__card" key={card}>
            <span className="shipments-loading-skeleton__shape shipments-loading-skeleton__status" />
            <span className="shipments-loading-skeleton__shape shipments-loading-skeleton__icon" />

            <div className="shipments-loading-skeleton__details">
              <span className="shipments-loading-skeleton__shape shipments-loading-skeleton__code" />
              <span className="shipments-loading-skeleton__shape shipments-loading-skeleton__label" />

              <div className="shipments-loading-skeleton__person">
                <span className="shipments-loading-skeleton__shape" />
                <span className="shipments-loading-skeleton__shape" />
              </div>
            </div>

            <div className="shipments-loading-skeleton__meta">
              <span className="shipments-loading-skeleton__shape" />
              <span className="shipments-loading-skeleton__shape" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
