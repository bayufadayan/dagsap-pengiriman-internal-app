import "./ActionButton.css";

import { Link } from "react-router-dom";

import MyButton from "@/components/ui/MyButton";

export default function ActionButton({
  label = "Aksi",
  children,
  icon,
  iconOnly = false,
  color = "var(--action-button-color)",
  to,
  href,
  target,
  rel,
  onClick,
  type = "button",
  className = "",
  disabled = false,
  "aria-label": ariaLabel,
  title,
  ...props
}) {
  const isRouterLink = to != null;
  const isAnchor = !isRouterLink && href != null;
  const isNavigation = isRouterLink || isAnchor;
  const safeRel = target === "_blank" ? rel ?? "noopener noreferrer" : rel;
  const navigationProps = isRouterLink
    ? { as: Link, to, target, rel: safeRel }
    : isAnchor
      ? { as: "a", href, target, rel: safeRel }
      : {};
  const accessibleLabel = ariaLabel ?? (iconOnly ? label : undefined);
  const tooltip = title ?? (iconOnly ? accessibleLabel : undefined);

  return (
    <MyButton
      {...navigationProps}
      {...props}
      className={[
        "action-button__control",
        iconOnly && "action-button__control--icon-only",
        disabled && isNavigation && "disabled",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      type={isNavigation ? undefined : type}
      variant="outline"
      color={color}
      size="sm"
      disabled={isNavigation ? undefined : disabled}
      aria-disabled={disabled && isNavigation ? "true" : undefined}
      tabIndex={disabled && isNavigation ? -1 : props.tabIndex}
      aria-label={accessibleLabel}
      title={tooltip}
      onClick={disabled && isNavigation ? (event) => event.preventDefault() : onClick}
    >
      {icon && <span className="action-button__icon" aria-hidden="true">{icon}</span>}
      {!iconOnly && (children ?? label)}
    </MyButton>
  );
}
