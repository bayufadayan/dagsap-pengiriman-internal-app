import "./ViewButton.css";

import ActionButton from "./ActionButton";

export default function ViewButton({ className = "", ...props }) {
  return (
    <ActionButton
      {...props}
      color="var(--view-button-color)"
      label="Lihat"
      className={["view-button__control", className].filter(Boolean).join(" ")}
    >
      Lihat
    </ActionButton>
  );
}
