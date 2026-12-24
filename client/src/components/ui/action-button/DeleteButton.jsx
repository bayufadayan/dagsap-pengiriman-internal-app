import "./DeleteButton.css";

import { Trash2 } from "lucide-react";

import ActionButton from "./ActionButton";

export default function DeleteButton({ className = "", ...props }) {
  return (
    <ActionButton
      {...props}
      color="var(--delete-button-color)"
      label="Hapus"
      icon={<Trash2 size={16} strokeWidth={2} />}
      iconOnly
      className={["delete-button__control", className].filter(Boolean).join(" ")}
    />
  );
}
