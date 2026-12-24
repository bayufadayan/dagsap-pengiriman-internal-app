import "./EditButton.css";

import ActionButton from "./ActionButton";

export default function EditButton({ className = "", ...props }) {
  return (
    <ActionButton
      {...props}
      color="var(--edit-button-color)"
      label="Edit"
      className={["edit-button__control", className].filter(Boolean).join(" ")}
    >
      Edit
    </ActionButton>
  );
}
