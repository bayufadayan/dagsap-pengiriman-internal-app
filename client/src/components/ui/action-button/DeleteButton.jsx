import "./DeleteButton.css";

import ActionButton from "./ActionButton";

export default function DeleteButton({ className = "", ...props }) {
  return (
    <ActionButton
      {...props}
      color="var(--delete-button-color)"
      label="Hapus"
      className={["delete-button__control", className].filter(Boolean).join(" ")}
    >
      Hapus
    </ActionButton>
  );
}
