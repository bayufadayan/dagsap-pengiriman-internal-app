import { Navigate, Route, Routes } from 'react-router-dom';
import GetStarted from '../pages/GetStarted.jsx';
import LoginPage from '../pages/Auth/LoginPage.jsx';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<GetStarted />} />
      <Route path="*" element={<Navigate to="/" replace />} />

      <Route path="/login" element={<LoginPage />} />
    </Routes>
  );
}

export default AppRoutes;