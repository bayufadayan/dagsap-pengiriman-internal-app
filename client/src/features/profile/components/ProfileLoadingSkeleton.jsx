import "./ProfileLoadingSkeleton.css";

const detailItems = [1, 2, 3, 4];
const roleItems = [1, 2, 3];

export default function ProfileLoadingSkeleton() {
  return (
    <div className="profile-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="profile-skeleton__message">
        Memuat profil. Informasi akun sedang disiapkan.
      </span>

      <div className="profile-skeleton__layout" aria-hidden="true">
        <section className="profile-skeleton__identity">
          <span className="profile-skeleton__shape profile-skeleton__avatar" />

          <div className="profile-skeleton__identity-copy">
            <span className="profile-skeleton__shape profile-skeleton__eyebrow" />
            <span className="profile-skeleton__shape profile-skeleton__name" />
            <span className="profile-skeleton__shape profile-skeleton__position" />

            <div className="profile-skeleton__identity-meta">
              <span className="profile-skeleton__shape" />
              <span className="profile-skeleton__shape" />
            </div>
          </div>
        </section>

        <div className="profile-skeleton__content">
          <section className="profile-skeleton__card">
            <div className="profile-skeleton__header">
              <span className="profile-skeleton__shape profile-skeleton__header-icon" />

              <div>
                <span className="profile-skeleton__shape profile-skeleton__header-title" />
                <span className="profile-skeleton__shape profile-skeleton__header-description" />
              </div>
            </div>

            <div className="profile-skeleton__detail-grid">
              {detailItems.map((item) => (
                <div className="profile-skeleton__detail-item" key={item}>
                  <span className="profile-skeleton__shape profile-skeleton__detail-icon" />

                  <div>
                    <span className="profile-skeleton__shape profile-skeleton__detail-label" />
                    <span className="profile-skeleton__shape profile-skeleton__detail-value" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="profile-skeleton__card">
            <div className="profile-skeleton__header">
              <span className="profile-skeleton__shape profile-skeleton__header-icon" />

              <div>
                <span className="profile-skeleton__shape profile-skeleton__header-title" />
                <span className="profile-skeleton__shape profile-skeleton__header-description" />
              </div>
            </div>

            <div className="profile-skeleton__roles">
              {roleItems.map((item) => (
                <span className="profile-skeleton__shape" key={item} />
              ))}
            </div>
          </section>

          <section className="profile-skeleton__card profile-skeleton__location-card">
            <div className="profile-skeleton__header">
              <span className="profile-skeleton__shape profile-skeleton__header-icon" />

              <div>
                <span className="profile-skeleton__shape profile-skeleton__header-title" />
                <span className="profile-skeleton__shape profile-skeleton__header-description" />
              </div>
            </div>

            <div className="profile-skeleton__location">
              <span className="profile-skeleton__shape profile-skeleton__location-icon" />

              <div>
                <span className="profile-skeleton__shape profile-skeleton__location-code" />
                <span className="profile-skeleton__shape profile-skeleton__location-name" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
