// eslint-disable-next-line no-unused-vars
import { Routes, Route, Navigate } from "react-router-dom";

// import useAuthBootstrap from "@/hooks/useAuthBootstrap";

import NotFoundPage from "./pages/NotFoundPage";
import LoadingPage from "./pages/LoadingPage";
import MaintenancePage from "./pages/MaintenancePage";

export default function AppRoutes() {
    // const { isBootstrapping } = useAuthBootstrap();
    const isMaintenance = import.meta.env.VITE_APP_MAINTENANCE_MODE === 'true';

    // if (isBootstrapping) {
    //     return <LoadingPage />;
    // }

    return (
        <Routes>
            {isMaintenance ? (
                <Route path="*" element={<MaintenancePage />} />
            ) : (
                <>
                    {/* <Route path="/" element={<Navigate to="/login" replace />} /> */}
                    <Route path="/" element={<LoadingPage />} />

                    {/* <Route element={<PublicRoute />}>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
                        <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
                        <Route path="/user/dashboard" element={<DashboardUserPage />} />
                        <Route path="/user/shipments" element={<ShipmentsUserPage />} />
                        <Route path="/user/shipments/:id" element={<ShipmentDetailUserPage />} />
                        <Route path="/user/create-shipment" element={<CreateShipmentPage />} />
                        <Route path="/user/incoming" element={<IncomingUserPage />} />
                        <Route path="/user/incoming/:id" element={<IncomingDetailUserPage />} />
                        <Route path="/user/profile" element={<ProfileUserPage />} />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={["DRIVER"]} />}>
                        <Route path="/driver" element={<Navigate to="/driver/dashboard" replace />} />
                        <Route path="/driver/dashboard" element={<DashboardDriverPage />} />
                        <Route path="/driver/tasks" element={<TasksDriverPage />} />
                        <Route path="/driver/tasks/:id" element={<TaskDetailDriverPage />} />
                        <Route path="/driver/scan" element={<ScanDriverPage />} />
                        <Route path="/driver/history" element={<HistoryDriverPage />} />
                        <Route path="/driver/profile" element={<ProfileDriverPage />} />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="/admin/dashboard" element={<DashboardAdminPage />} />
                        <Route path="/admin/shipments" element={<ShipmentsAdminPage />} />
                        <Route path="/admin/monitoring" element={<MonitoringAdminPage />} />
                        <Route path="/admin/assignments" element={<AssignmentsAdminPage />} />
                        <Route path="/admin/drivers" element={<DriversAdminPage />} />
                        <Route path="/admin/users" element={<UsersAdminPage />} />
                        <Route path="/admin/locations" element={<LocationsAdminPage />} />
                        <Route path="/admin/divisions" element={<DivisionsAdminPage />} />
                        <Route path="/admin/positions" element={<PositionsAdminPage />} />
                        <Route path="/admin/profile" element={<ProfileAdminPage />} />
                    </Route> */}

                    <Route path="*" element={<NotFoundPage />} />
                </>
            )}

        </Routes>
    );
}

// export function PublicRoute() {
//     const user = useAuthStore((state) => state.user);
//     const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

//     if (isAuthenticated && user) {
//         return <Navigate to={getRedirectPathByRole(user.role)} replace />;
//     }

//     return <Outlet />;
// }

// export default function ProtectedRoute({ allowedRoles = [] }) {
//     const user = useAuthStore((state) => state.user);
//     const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

//     if (!isAuthenticated || !user) {
//         return <Navigate to="/login" replace />;
//     }

//     if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
//         return <Navigate to={getRedirectPathByRole(user.role)} replace />;
//     }

//     return <Outlet />;
// }