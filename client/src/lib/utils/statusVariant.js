export function getSoftBadgeClass(variant) {
  const map = {
    primary: "bg-primary-subtle text-primary",
    success: "bg-success-subtle text-success",
    warning: "bg-warning-subtle text-warning-emphasis",
    danger: "bg-danger-subtle text-danger",
    secondary: "bg-secondary-subtle text-secondary",
    purple: "text-purple",
  };

  return map[variant] || map.secondary;
}