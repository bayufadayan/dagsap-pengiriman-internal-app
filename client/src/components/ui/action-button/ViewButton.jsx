import "./ViewButton.css";

import { Eye } from "lucide-react";

import ActionButton from "./ActionButton";

export default function ViewButton({ className = "", ...props }) {
  return (
    <ActionButton
      {...props}
      color="var(--view-button-color)"
      label="Lihat"
      icon={<Eye size={16} strokeWidth={2} />}
      iconOnly
      className={["view-button__control", className].filter(Boolean).join(" ")}
    />
  );
}
