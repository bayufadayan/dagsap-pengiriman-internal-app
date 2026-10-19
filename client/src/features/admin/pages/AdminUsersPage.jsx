import "./AdminMasterPage.css";

import { useSearchParams } from "react-router-dom";

import AdminUsersContent from "../components/AdminUsersContent";

export default function AdminUsersPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") ?? "";

  return <AdminUsersContent key={initialRole} initialRole={initialRole} />;
}
