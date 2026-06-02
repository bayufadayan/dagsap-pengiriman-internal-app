import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "@/stores/authStore";
import { getRedirectPathByRole } from "@/lib/constants/auth";

export default function PublicRoute() {
  const { user, isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to={getRedirectPathByRole(user?.role)} replace />;
  }

  return <Outlet />;
}
