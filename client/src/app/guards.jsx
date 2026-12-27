import { Navigate, Outlet, useLocation } from "react-router-dom";

import { getAuditAttachmentReturnPath } from "@/features/another-apps/laporan-audit/barAttachmentUrl";
import { useAuth } from "@/features/auth/context/AuthContext";

import LoadingPage from "./pages/LoadingPage";

export function PublicRoute() {
  const { user, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <LoadingPage />;
  }

  if (user) {
    const from = location.state?.from;
    const destination = getAuditAttachmentReturnPath(from) ?? "/dashboard";
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}

export function ProtectedRoute({ allowedRoles = [] }) {
  const { user, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <LoadingPage />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{
      from: location.pathname + location.search + location.hash,
    }} />;
  }

  if (allowedRoles.length > 0) {
    let hasRole = false;
    for (const role of allowedRoles) {
      if (user.roles.includes(role)) {
        hasRole = true;
        break;
      }
    }

    if (!hasRole) {
      return (
        <Navigate to="/forbidden" replace state={{ from: location.pathname + location.search }} />
      );
    }
  }

  return <Outlet />;
}
