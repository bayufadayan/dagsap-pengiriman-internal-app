import { Navigate } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";

import { getDashboardPath } from "../utils/dashboardPath";

export default function DashboardRedirect() {
  const { user } = useAuth();

  return <Navigate to={getDashboardPath(user)} replace />;
}
