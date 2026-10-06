import "./PicDashboardLoadingSkeleton.css";

const stats = [1, 2, 3];
const boxCards = [1, 2];
const driverCards = [1, 2];

export default function PicDashboardLoadingSkeleton({ showMonitoring = true }) {
  return (
    <div className="pic-dashboard-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="pic-dashboard-skeleton__message">Memuat dashboard pengelolaan box.</span>

      <div className="pic-dashboard-skeleton__content" aria-hidden="true">
        <div className="pic-dashboard-skeleton__tabs">
          <span className="pic-dashboard-skeleton__shape" />
          <span className="pic-dashboard-skeleton__shape" />
          <span className="pic-dashboard-skeleton__shape" />
        </div>

        <div
          className={`pic-dashboard-skeleton__workspace${
            showMonitoring ? "" : " pic-dashboard-skeleton__workspace--full"
          }`}
        >
          <div className="pic-dashboard-skeleton__main">
            <div className="pic-dashboard-skeleton__stats">
              {stats.map((stat) => (
                <div className="pic-dashboard-skeleton__stat" key={stat}>
                  <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__stat-icon" />
                  <div>
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__line pic-dashboard-skeleton__line--label" />
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__line pic-dashboard-skeleton__line--number" />
                  </div>
                </div>
              ))}
            </div>

            <div className="pic-dashboard-skeleton__toolbar">
              <span className="pic-dashboard-skeleton__shape" />
              <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__toolbar-queue" />
              <span className="pic-dashboard-skeleton__shape" />
            </div>

            <section className="pic-dashboard-skeleton__section">
              <div className="pic-dashboard-skeleton__section-heading">
                <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__section-title" />
                <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__section-action" />
              </div>

              <div className="pic-dashboard-skeleton__box-list">
                {boxCards.map((card) => (
                  <div className="pic-dashboard-skeleton__box-card" key={card}>
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__ribbon" />
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__box-icon" />
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__line pic-dashboard-skeleton__line--code" />
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__line pic-dashboard-skeleton__line--name" />
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__destination" />
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__box-action" />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {showMonitoring && (
            <aside className="pic-dashboard-skeleton__section pic-dashboard-skeleton__monitor">
              <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__section-title" />
              <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__group-label" />

              <div className="pic-dashboard-skeleton__driver-list">
                {driverCards.map((driver) => (
                  <div className="pic-dashboard-skeleton__driver" key={driver}>
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__driver-avatar" />
                    <div>
                      <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__line pic-dashboard-skeleton__line--driver" />
                      <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__line pic-dashboard-skeleton__line--route" />
                    </div>
                    <span className="pic-dashboard-skeleton__shape pic-dashboard-skeleton__driver-state" />
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
