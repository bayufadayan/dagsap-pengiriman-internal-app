import { Navigate, Route, Routes } from "react-router-dom";

import AdminActivityPage from "@/features/admin/pages/AdminActivityPage";
import AdminBarSettingsPage from "@/features/admin/pages/AdminBarSettingsPage";
import AdminBaSettingsPage from "@/features/admin/pages/AdminBaSettingsPage";
import AdminBoxDetailPage from "@/features/admin/pages/AdminBoxDetailPage";
import AdminBoxesPage from "@/features/admin/pages/AdminBoxesPage";
import AdminCodeSequenceDetailPage from "@/features/admin/pages/AdminCodeSequenceDetailPage";
import AdminCodeSequencesPage from "@/features/admin/pages/AdminCodeSequencesPage";
import AdminDashboardPage from "@/features/admin/pages/AdminDashboardPage";
import AdminDeliveryProofDetailPage from "@/features/admin/pages/AdminDeliveryProofDetailPage";
import AdminDeliveryProofsPage from "@/features/admin/pages/AdminDeliveryProofsPage";
import AdminImageDetailPage from "@/features/admin/pages/AdminImageDetailPage";
import AdminImageGalleryPage from "@/features/admin/pages/AdminImageGalleryPage";
import AdminLocationDetailPage from "@/features/admin/pages/AdminLocationDetailPage";
import AdminLocationsPage from "@/features/admin/pages/AdminLocationsPage";
import AdminPickupCancellationDetailPage from "@/features/admin/pages/AdminPickupCancellationDetailPage";
import AdminPickupCancellationsPage from "@/features/admin/pages/AdminPickupCancellationsPage";
import AdminShipmentDetailPage from "@/features/admin/pages/AdminShipmentDetailPage";
import AdminShipmentsPage from "@/features/admin/pages/AdminShipmentsPage";
import AdminTrackingPage from "@/features/admin/pages/AdminTrackingPage";
import AdminTripDetailPage from "@/features/admin/pages/AdminTripDetailPage";
import AdminTripsPage from "@/features/admin/pages/AdminTripsPage";
import AdminUserDetailPage from "@/features/admin/pages/AdminUserDetailPage";
import AdminUserRolesPage from "@/features/admin/pages/AdminUserRolesPage";
import AdminUsersPage from "@/features/admin/pages/AdminUsersPage";
import AnotherAppsPage from "@/features/another-apps/AnotherAppsPage";
import BaRecordDetailPage from "@/features/another-apps/berita-acara/BaRecordDetailPage";
import BeritaAcaraPage from "@/features/another-apps/berita-acara/BeritaAcaraPage";
import CreateBeritaAcaraPage from "@/features/another-apps/berita-acara/CreateBeritaAcaraPage";
import AuditReportDetailPage from "@/features/another-apps/laporan-audit/AuditReportDetailPage";
import AuditReportPage from "@/features/another-apps/laporan-audit/AuditReportPage";
import LoginPage from "@/features/auth/pages/LoginPage";
import DashboardRedirect from "@/features/dashboard/components/DashboardRedirect";
import CourierDashboardPage from "@/features/dashboard/pages/CourierDashboard";
import DriverDashboardPage from "@/features/dashboard/pages/DriverDashboard";
import PicDashboardPage from "@/features/dashboard/pages/PicDashboardPage";
import UserDashboardPage from "@/features/dashboard/pages/UserDashboardPage";
import BoxHistoryPage from "@/features/history/pages/BoxHistoryPage";
import CourierHistoryPage from "@/features/history/pages/CourierHistoryPage";
import TripHistoryPage from "@/features/history/pages/TripHistoryPage";
import ProfilePage from "@/features/profile/pages/ProfilePage";
import ShipmentDetailPage from "@/features/shipments/pages/ShipmentDetailPage";
import ShipmentsPage from "@/features/shipments/pages/ShipmentsPage";
import AdminUpdateDetailPage from "@/features/updates/pages/AdminUpdateDetailPage";
import AdminUpdateEditorPage from "@/features/updates/pages/AdminUpdateEditorPage";
import AdminUpdatesPage from "@/features/updates/pages/AdminUpdatesPage";
import UpdateDetailPage from "@/features/updates/pages/UpdateDetailPage";
import UpdatesPage from "@/features/updates/pages/UpdatesPage";
import MainLayout from "@/layouts/MainLayout";

import { ProtectedRoute, PublicRoute } from "./guards";
import AboutPage from "./pages/AboutPage";
import ForbiddenPage from "./pages/ForbiddenPage";
import MaintenancePage from "./pages/MaintenancePage";
import NotFoundPage from "./pages/NotFoundPage";
import PreviewDashboardUserPage from "./pages/preview/PreviewDashboardUserPage";
import PreviewShipmentDetailPage from "./pages/preview/PreviewShipmentDetailPage";

export default function AppRoutes() {
  const isMaintenance = import.meta.env.VITE_APP_MAINTENANCE_MODE === "true";

  return (
    <Routes>
      {isMaintenance ? (
        <Route path="*" element={<MaintenancePage />} />
      ) : (
        <>
          <Route element={<PublicRoute />}>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route path="/forbidden" element={<ForbiddenPage />} />

            <Route element={<MainLayout />}>
              <Route path="/shipments" element={<ShipmentsPage />} />
              <Route path="/shipments/:id" element={<ShipmentDetailPage />} />
              <Route path="/profile" element={<Navigate to="/profile/me" />} />
              <Route path="/profile/me" element={<ProfilePage />} />
              <Route path="/updates" element={<UpdatesPage />} />
              <Route path="/updates/:id" element={<UpdateDetailPage />} />
              <Route path="/preview" element={<PreviewShipmentDetailPage />} />
              <Route path="/preview/shipment-detail" element={<PreviewShipmentDetailPage />} />
              <Route path="/preview/dasboard-users" element={<PreviewDashboardUserPage />} />

              <Route path="/apps" element={<AnotherAppsPage />} />
              <Route path="/apps/berita-acara" element={<BeritaAcaraPage />} />
              <Route path="/apps/berita-acara/create" element={<CreateBeritaAcaraPage />} />
              <Route path="/apps/berita-acara/:id/revisi" element={<CreateBeritaAcaraPage />} />
              <Route path="/apps/berita-acara/:id" element={<BaRecordDetailPage />} />
              <Route path="/apps/laporan-audit" element={<AuditReportPage />} />
              <Route path="/apps/laporan-audit/:id" element={<AuditReportDetailPage />} />

              <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
                <Route path="/dashboard/user" element={<UserDashboardPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["pic"]} />}>
                <Route path="/dashboard/pic" element={<PicDashboardPage />} />
                <Route path="/boxes/history" element={<BoxHistoryPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["driver"]} />}>
                <Route path="/dashboard/driver" element={<DriverDashboardPage />} />
                <Route path="/driver-trips/history" element={<TripHistoryPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["courier"]} />}>
                <Route path="/dashboard/courier" element={<CourierDashboardPage />} />
                <Route path="/courier/history" element={<CourierHistoryPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
                <Route path="/admin/ba-settings" element={<AdminBaSettingsPage />} />
                <Route path="/admin/bar-settings" element={<AdminBarSettingsPage />} />
                <Route path="/admin/updates" element={<AdminUpdatesPage />} />
                <Route path="/admin/updates/new" element={<AdminUpdateEditorPage />} />
                <Route path="/admin/updates/:id" element={<AdminUpdateDetailPage />} />
                <Route path="/admin/updates/:id/edit" element={<AdminUpdateEditorPage />} />
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/activity" element={<AdminActivityPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
                <Route path="/admin/locations" element={<AdminLocationsPage />} />
                <Route path="/admin/locations/:id" element={<AdminLocationDetailPage />} />
                <Route path="/admin/shipments" element={<AdminShipmentsPage />} />
                <Route path="/admin/shipments/:id" element={<AdminShipmentDetailPage />} />
                <Route path="/admin/driver-trips" element={<AdminTripsPage />} />
                <Route path="/admin/driver-trips/:id" element={<AdminTripDetailPage />} />
                <Route path="/admin/boxes" element={<AdminBoxesPage />} />
                <Route path="/admin/boxes/:id" element={<AdminBoxDetailPage />} />
                <Route path="/admin/tracking" element={<AdminTrackingPage />} />
                <Route path="/admin/image-gallery" element={<AdminImageGalleryPage />} />
                <Route path="/admin/image-gallery/:id" element={<AdminImageDetailPage />} />
                <Route path="/admin/code-sequences" element={<AdminCodeSequencesPage />} />
                <Route path="/admin/code-sequences/:id" element={<AdminCodeSequenceDetailPage />} />
                <Route path="/admin/delivery-proofs" element={<AdminDeliveryProofsPage />} />
                <Route
                  path="/admin/delivery-proofs/:id"
                  element={<AdminDeliveryProofDetailPage />}
                />
                <Route
                  path="/admin/pickup-cancellations"
                  element={<AdminPickupCancellationsPage />}
                />
                <Route
                  path="/admin/pickup-cancellations/:id"
                  element={<AdminPickupCancellationDetailPage />}
                />
                <Route path="/admin/user-roles" element={<AdminUserRolesPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </>
      )}
    </Routes>
  );
}
