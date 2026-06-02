import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "@/stores/authStore";
import { getRedirectPathByRole } from "@/lib/constants/auth";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getRedirectPathByRole(user?.role)} replace />;
  }

  return <Outlet />;
}
