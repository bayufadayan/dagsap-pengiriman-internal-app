import "./EditButton.css";

import { Pencil } from "lucide-react";

import ActionButton from "./ActionButton";

export default function EditButton({ className = "", ...props }) {
  return (
    <ActionButton
      {...props}
      color="var(--edit-button-color)"
      label="Edit"
      icon={<Pencil size={16} strokeWidth={2} />}
      iconOnly
      className={["edit-button__control", className].filter(Boolean).join(" ")}
    />
  );
}
