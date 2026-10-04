import "./SearchShipmentLoadingSkeleton.css";

const skeletonCards = [1, 2, 3];

export default function SearchShipmentLoadingSkeleton() {
  return (
    <div className="search-shipment-skeleton" role="status" aria-live="polite">
      <span className="search-shipment-skeleton__message">
        Mencari kiriman. Hasil pencarian sedang disiapkan.
      </span>

      <div className="search-shipment-skeleton__content" aria-hidden="true">
        <div className="search-shipment-skeleton__heading">
          <div>
            <span className="search-shipment-skeleton__shape search-shipment-skeleton__title" />
            <span className="search-shipment-skeleton__shape search-shipment-skeleton__subtitle" />
          </div>
          <span className="search-shipment-skeleton__shape search-shipment-skeleton__count" />
        </div>

        <div className="search-shipment-skeleton__list">
          {skeletonCards.map((card) => (
            <div className="search-shipment-skeleton__card" key={card}>
              <span className="search-shipment-skeleton__shape search-shipment-skeleton__status" />
              <span className="search-shipment-skeleton__shape search-shipment-skeleton__icon" />

              <div className="search-shipment-skeleton__details">
                <span className="search-shipment-skeleton__shape search-shipment-skeleton__code" />
                <span className="search-shipment-skeleton__shape search-shipment-skeleton__line" />
                <span className="search-shipment-skeleton__shape search-shipment-skeleton__line search-shipment-skeleton__line--short" />
              </div>

              <div className="search-shipment-skeleton__meta">
                <span className="search-shipment-skeleton__shape" />
                <span className="search-shipment-skeleton__shape" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
