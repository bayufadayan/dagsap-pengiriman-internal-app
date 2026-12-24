import { Link } from "react-router-dom";

import ActionLink from "@/components/ui/action-button/ActionLink";

export default function AdminUpdateLink({ data, value }) {
  return data ? (
    value ? (
      <Link to={`/admin/updates/${data.id}`} className="admin-updates-page__version-link">
        v{value}
      </Link>
    ) : (
      <ActionLink to={`/admin/updates/${data.id}`} label="Kelola" />
    )
  ) : null;
}
