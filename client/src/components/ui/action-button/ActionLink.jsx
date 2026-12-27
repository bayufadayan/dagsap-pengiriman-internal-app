import "./ActionLink.css";

import ActionButton from "./ActionButton";

export default function ActionLink({
  label = "Buka",
  color = "var(--action-link-color)",
  className = "",
  ...props
}) {
  if (props.to == null && props.href == null) return null;

  return (
    <ActionButton
      {...props}
      label={label}
      color={color}
      className={["action-link__control", className].filter(Boolean).join(" ")}
    />
  );
}
