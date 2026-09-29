import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";

import LoadingPage from "./pages/LoadingPage";

export function PublicRoute() {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingPage />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export function ProtectedRoute({ allowedRoles = [] }) {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingPage />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0) {
    const hasRole = allowedRoles.some((role) => user.roles.includes(role));

    if (!hasRole) {
      return <Navigate to="/forbidden" replace />;
    }
  }

  return <Outlet />;
}
