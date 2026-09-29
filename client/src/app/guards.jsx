import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";

import LoadingPage from "./pages/LoadingPage";

export function PublicRoute() {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingPage />;
  }

  if (user) {
    return <Navigate to="/preview" replace />;
  }

  return <Outlet />;
}

export function ProtectedRoute() {
  const { user, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <LoadingPage />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
