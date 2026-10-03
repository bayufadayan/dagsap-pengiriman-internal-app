import "./MyStatsCard.css";

import clsx from "clsx";

const AVAILABLE_VARIANTS = ["primary", "info", "warning", "neutral"];

export default function MyStatsCard({
  label,
  count,
  icon: Icon,
  variant = "neutral",
  className = "",
}) {
  const selectedVariant = AVAILABLE_VARIANTS.includes(variant) ? variant : "neutral";

  return (
    <div className={clsx("my-stats-card", `my-stats-card--${selectedVariant}`, className)}>
      <div className="my-stats-card__content">
        <span className="my-stats-card__label">{label}</span>
        <strong className="my-stats-card__count">{count}</strong>
      </div>

      {Icon && <Icon className="my-stats-card__icon" aria-hidden="true" />}
    </div>
  );
}
