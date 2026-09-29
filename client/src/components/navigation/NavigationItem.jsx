import "./NavigationItem.css";

import { Link } from "react-router-dom";

import { getNavigationKey } from "@/utils/navigation/navigationHelpers";

export default function NavigationItem({
  item,
  activeKey,
  variant = "default",
  onSelect,
  onActionClick,
}) {
  const Icon = item.icon;
  const itemKey = getNavigationKey(item);
  const active = activeKey === itemKey;
  const className = `navigation-item navigation-item--${variant}${active ? " navigation-item--active" : ""}`;
  const content = (
    <>
      {Icon ? (
        <Icon
          className="navigation-item__icon"
          size={20}
          strokeWidth={active ? 2.25 : 1.8}
          aria-hidden="true"
        />
      ) : (
        <span className="navigation-item__icon" aria-hidden="true">
          {item.label.charAt(0)}
        </span>
      )}
      <span className="navigation-item__label">
        {variant === "bottom" ? (item.mobileLabel ?? item.label) : item.label}
      </span>
    </>
  );

  if (variant === "action" && onActionClick) {
    return (
      <button
        className={className}
        type="button"
        title={item.label}
        aria-label={item.label}
        onClick={() => {
          onActionClick(item);
          onSelect?.();
        }}
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      className={className}
      to={item.path}
      state={{ navigationKey: itemKey, navigationLabel: item.label }}
      aria-current={active ? "page" : undefined}
      aria-label={item.label}
      title={item.label}
      onClick={onSelect}
    >
      {content}
    </Link>
  );
}
