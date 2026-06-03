import { Navigate, Outlet } from "react-router-dom";

import useAuthStore from "@/stores/authStore";
import { getRedirectPathByRole } from "@/lib/constants/auth";

export default function PublicRoute() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated && user) {
    return <Navigate to={getRedirectPathByRole(user.role)} replace />;
  }

  return <Outlet />;
}
