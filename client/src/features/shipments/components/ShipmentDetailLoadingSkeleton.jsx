import "./ShipmentDetailLoadingSkeleton.css";

const routeStops = [1, 2, 3, 4];
const trackingRows = [1, 2, 3];
const itemRows = [1, 2];

export default function ShipmentDetailLoadingSkeleton() {
  return (
    <div className="shipment-detail-skeleton" role="status" aria-live="polite">
      <span className="shipment-detail-skeleton__message">
        Memuat detail pengiriman. Informasi kiriman sedang disiapkan.
      </span>

      <div className="shipment-detail-skeleton__layout" aria-hidden="true">
        <header className="shipment-detail-skeleton__header">
          <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__breadcrumbs" />

          <div className="shipment-detail-skeleton__title-row">
            <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__title" />
            <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__copy" />
          </div>

          <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__description" />
        </header>

        <section className="shipment-detail-skeleton__highlight">
          <div className="shipment-detail-skeleton__highlight-main">
            <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__status" />
            <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__highlight-title" />
            <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__highlight-description" />

            <div className="shipment-detail-skeleton__details">
              <span className="shipment-detail-skeleton__shape" />
              <span className="shipment-detail-skeleton__shape" />
              <span className="shipment-detail-skeleton__shape" />
              <span className="shipment-detail-skeleton__shape" />
            </div>
          </div>

          <div className="shipment-detail-skeleton__summary">
            <span className="shipment-detail-skeleton__shape" />
            <span className="shipment-detail-skeleton__shape" />
            <span className="shipment-detail-skeleton__shape" />
            <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__summary-note" />
          </div>
        </section>

        <section className="shipment-detail-skeleton__actions">
          <div className="shipment-detail-skeleton__action-group">
            <span className="shipment-detail-skeleton__shape" />
            <span className="shipment-detail-skeleton__shape" />
            <span className="shipment-detail-skeleton__shape" />
          </div>

          <div className="shipment-detail-skeleton__action-group shipment-detail-skeleton__action-group--end">
            <span className="shipment-detail-skeleton__shape" />
            <span className="shipment-detail-skeleton__shape" />
          </div>
        </section>

        <div className="shipment-detail-skeleton__body">
          <div className="shipment-detail-skeleton__content">
            <section className="shipment-detail-skeleton__card shipment-detail-skeleton__route">
              <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__section-title" />
              <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__section-description" />

              <div className="shipment-detail-skeleton__route-list">
                {routeStops.map((stop) => (
                  <div className="shipment-detail-skeleton__route-stop" key={stop}>
                    <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__route-marker" />
                    <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__route-label" />
                    <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__route-place" />
                  </div>
                ))}
              </div>
            </section>

            <section className="shipment-detail-skeleton__card shipment-detail-skeleton__tracking">
              <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__section-title" />

              <div className="shipment-detail-skeleton__tracking-list">
                {trackingRows.map((row) => (
                  <div className="shipment-detail-skeleton__tracking-row" key={row}>
                    <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__tracking-marker" />

                    <div>
                      <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__tracking-title" />
                      <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__tracking-line" />
                      <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__tracking-line shipment-detail-skeleton__tracking-line--short" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="shipment-detail-skeleton__aside">
            <section className="shipment-detail-skeleton__card shipment-detail-skeleton__items">
              <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__section-title" />
              <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__ribbon" />

              <div className="shipment-detail-skeleton__item-list">
                {itemRows.map((row) => (
                  <div className="shipment-detail-skeleton__item" key={row}>
                    <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__thumbnail" />

                    <div>
                      <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__item-title" />
                      <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__item-description" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="shipment-detail-skeleton__card shipment-detail-skeleton__proof">
              <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__section-title" />
              <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__ribbon" />

              <div className="shipment-detail-skeleton__proof-row">
                <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__proof-photo" />

                <div>
                  <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__proof-title" />
                  <span className="shipment-detail-skeleton__shape shipment-detail-skeleton__proof-description" />
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
