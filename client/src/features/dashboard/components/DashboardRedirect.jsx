import { Navigate } from "react-router-dom";

import { useAuth } from "@/features/auth/context/AuthContext";
import { getFinalNavigation } from "@/utils/navigation/getFinalNavigation";

export default function DashboardRedirect() {
  const { user } = useAuth();
  const navigation = getFinalNavigation(user);
  const firstPath = navigation.mainMenu[0]?.path ?? "/forbidden";

  return <Navigate to={firstPath} replace />;
}
