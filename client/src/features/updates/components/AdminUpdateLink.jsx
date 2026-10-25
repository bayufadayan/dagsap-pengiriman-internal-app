import { Link } from "react-router-dom";

export default function AdminUpdateLink({ data, value }) {
  return data ? (
    <Link
      to={`/admin/updates/${data.id}`}
      className={value ? "admin-updates-page__version-link" : "btn btn-sm btn-outline-primary"}
    >
      {value ? `v${value}` : "Kelola"}
    </Link>
  ) : null;
}
