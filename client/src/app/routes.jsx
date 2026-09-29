import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "@/features/auth/pages/LoginPage";

import { ProtectedRoute, PublicRoute } from "./guards";
import AboutPage from "./pages/AboutPage";
import NotFoundPage from "./pages/NotFoundPage";
import PreviewPage from "./pages/PreviewPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/about" element={<AboutPage />} />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/preview" element={<PreviewPage />} />
      </Route>

      {/* <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route> */}

      {/* <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
        <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="/user/dashboard" element={<DashboardUserV2 />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
        <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
        <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["pic"]} />}>
        <Route path="/pic" element={<Navigate to="/pic/dashboard" replace />} />
        <Route path="/pic/dashboard" element={<h1>Dashboard PIC</h1>} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin", "super_admin"]} />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      </Route> */}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
