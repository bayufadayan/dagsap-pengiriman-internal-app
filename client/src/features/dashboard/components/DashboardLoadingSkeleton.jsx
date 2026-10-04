import "./DashboardLoadingSkeleton.css";

export default function DashboardLoadingSkeleton() {
  return (
    <div className="dashboard-loading-skeleton" role="status" aria-live="polite">
      <span className="dashboard-loading-skeleton__message">Memuat data dashboard.</span>

      <div className="dashboard-loading-skeleton__content" aria-hidden="true">
        <div className="dashboard-loading-skeleton__stats">
          {[1, 2, 3, 4].map((stat) => (
            <div className="dashboard-loading-skeleton__stat" key={stat}>
              <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__stat-icon" />
              <div>
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--label" />
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--count" />
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-loading-skeleton__action">
          <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__search" />
          <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__create-button" />
        </div>

        <div className="dashboard-loading-skeleton__columns">
          <div className="dashboard-loading-skeleton__left-column">
            <section className="dashboard-loading-skeleton__section">
              <div className="dashboard-loading-skeleton__section-heading">
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__section-icon" />
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__section-title" />
              </div>

              <div className="dashboard-loading-skeleton__incoming-list">
                {[1, 2].map((card) => (
                  <div className="dashboard-loading-skeleton__incoming-card" key={card}>
                    <div className="dashboard-loading-skeleton__incoming-header">
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__incoming-icon" />
                      <div>
                        <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--small" />
                        <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--wide" />
                        <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--medium" />
                      </div>
                    </div>

                    <div className="dashboard-loading-skeleton__incoming-body">
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__information" />
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--wide" />
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--medium" />
                    </div>

                    <div className="dashboard-loading-skeleton__incoming-footer">
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--medium" />
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__detail-button" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="dashboard-loading-skeleton__section">
              <div className="dashboard-loading-skeleton__section-heading">
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__section-icon" />
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__section-title dashboard-loading-skeleton__section-title--short" />
              </div>

              <div className="dashboard-loading-skeleton__shipment-list">
                {[1, 2].map((card) => (
                  <div className="dashboard-loading-skeleton__shipment-card" key={card}>
                    <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__shipment-icon" />
                    <div>
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--medium" />
                      <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--wide" />
                    </div>
                    <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__shipment-meta" />
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="dashboard-loading-skeleton__section dashboard-loading-skeleton__tracking">
            <div className="dashboard-loading-skeleton__section-heading">
              <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__section-title" />
            </div>

            <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__tracking-tabs" />

            <div className="dashboard-loading-skeleton__tracking-shipment">
              <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__tracking-icon" />
              <div>
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--small" />
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--wide" />
                <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__line dashboard-loading-skeleton__line--medium" />
              </div>
            </div>

            <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__tracking-information" />
            <span className="dashboard-loading-skeleton__shape dashboard-loading-skeleton__tracking-status" />

            <div className="dashboard-loading-skeleton__tracking-timeline">
              <span className="dashboard-loading-skeleton__shape" />
              <span className="dashboard-loading-skeleton__shape" />
              <span className="dashboard-loading-skeleton__shape" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
