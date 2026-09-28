import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";
import { getRedirectPathByRole } from "@/utils/roleRedirectPath";

export function PublicRoute() {
  const auth = useAuth();
  const user = auth.user;
  const isBootstrapping = auth.isBootstrapping;

  if (isBootstrapping) {
    return null;
  }

  if (user) {
    const redirectPath = getRedirectPathByRole(user.role);
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
}

export function ProtectedRoute({ allowedRoles = [] }) {
  const auth = useAuth();
  const user = auth.user;
  const isBootstrapping = auth.isBootstrapping;

  if (isBootstrapping) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const hasRoleRestriction = allowedRoles.length > 0;
  const roleIsAllowed = allowedRoles.includes(user.role);

  if (hasRoleRestriction && !roleIsAllowed) {
    const redirectPath = getRedirectPathByRole(user.role);
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
}
