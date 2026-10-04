import "./DashboardSection.css";

export default function DashboardSection({ id, icon: Icon, title, action, children }) {

  return (
    <section
      className="dashboard-section"
      aria-labelledby={id}
    >
      <header className="dashboard-section__header">
        <div className="dashboard-section__heading">
          {Icon && (
            <span className="dashboard-section__icon" aria-hidden="true">
              <Icon size={21} />
            </span>
          )}

          <div className="dashboard-section__heading-copy">
            <h2 id={id}>{title}</h2>  
          </div>
        </div>

        {action && <div className="dashboard-section__action">{action}</div>}
      </header>

      <div className="dashboard-section__content">{children}</div>
    </section>
  );
}
