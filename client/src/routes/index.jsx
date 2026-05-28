import { Route, Routes } from "react-router-dom";
import DashboardUserPage from "@/pages/User/DashboardUserPage";
import LoginPage from "@/pages/Auth/LoginPage.jsx";
import ForgotPasswordPage from "@/pages/Auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "@/pages/Auth/ResetPasswordPage.jsx";
import DashboardAdminPage from "@/pages/Admin/DashboardAdminPage";
import ShipmentsAdminPage from "@/pages/Admin/ShipmentsAdminPage";
import NotFoundPage from "@/pages/Error/NotFoundPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardUserPage />} />

      {/* AUTH ROUTES */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* ADMIN ROUTES */}
      <Route path="/admin/" element={<DashboardAdminPage />} />
      <Route path="/admin/shipment" element={<ShipmentsAdminPage />} />

      {/* NOT FOUND ROUTES */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
