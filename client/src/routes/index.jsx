import { Navigate, Route, Routes } from "react-router-dom";
import GetStarted from "../pages/GetStarted.jsx";
import LoginPage from "../pages/Auth/LoginPage.jsx";
import ForgotPasswordPage from "@/pages/Auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "@/pages/Auth/ResetPasswordPage.jsx";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<GetStarted />} />
      <Route path="*" element={<Navigate to="/" replace />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
    </Routes>
  );
}

export default AppRoutes;
