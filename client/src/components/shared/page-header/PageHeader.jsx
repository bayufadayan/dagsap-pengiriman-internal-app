import "./PageHeader.css";

import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function PageHeader({
  title,
  description,
  breadcrumbs = [],
  action,
  actionPlacement = "side",
  onBack,
  backLabel = "Kembali",
}) {
  const actionBesideTitle = actionPlacement === "title";
  const actionOnSide = action && !actionBesideTitle;
  const hasPageNavigation = Boolean(onBack || breadcrumbs.length > 0);

  return (
    <header className={`page-header${actionOnSide ? " page-header--side-action" : ""}`}>
      <div className="page-header__content">
        {hasPageNavigation && (
          <div className="page-header__navigation">
            {onBack && (
              <button type="button" className="page-header__back" onClick={onBack}>
                <ArrowLeft size={16} aria-hidden="true" />
                {backLabel}
              </button>
            )}

            {onBack && breadcrumbs.length > 0 && (
              <span className="page-header__navigation-divider" aria-hidden="true">
                |
              </span>
            )}

            {breadcrumbs.length > 0 && (
              <nav className="page-header__breadcrumbs" aria-label="Breadcrumb">
                <ol>
                  {breadcrumbs.map((breadcrumb, index) => (
                    <li key={`${breadcrumb.label}-${index}`}>
                      {index > 0 && (
                        <span className="page-header__separator" aria-hidden="true">
                          /
                        </span>
                      )}
                      {breadcrumb.to ? (
                        <Link
                          to={breadcrumb.to}
                          aria-current={index === breadcrumbs.length - 1 ? "page" : undefined}
                        >
                          {breadcrumb.label}
                        </Link>
                      ) : (
                        <span aria-current={index === breadcrumbs.length - 1 ? "page" : undefined}>
                          {breadcrumb.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        )}

        <div className="page-header__title-row">
          <h1 className="page-header__title">{title}</h1>
          {action && actionBesideTitle && <div className="page-header__title-action">{action}</div>}
        </div>
        <p className="page-header__description">{description}</p>
      </div>

      {actionOnSide && <div className="page-header__side-action">{action}</div>}
    </header>
  );
}
