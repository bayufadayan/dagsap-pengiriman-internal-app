import "./PicBoxEmptyState.css";

import { Box } from "lucide-react";

export default function PicBoxEmptyState({ title, description, children }) {
  return (
    <div className="pic-box-empty-state" role="status">
      <span className="pic-box-empty-state__icon" aria-hidden="true">
        <Box size={22} />
      </span>

      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      {children}
    </div>
  );
}
