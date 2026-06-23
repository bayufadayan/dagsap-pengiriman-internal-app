import "../dashboard.module.css";
import MainLayout from "@/layouts/MainLayout";

// COMPONENTS
import StatTile from "../components/StatTile";
import Greeting from "../components/Greeting";
import CtaButtons from "../components/CTAButton";
import RecentShipments from "../components/RecentShipments";
import Notifications from "../components/Notifications";

// CONSTANTS
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
const DUMMY_RECENT_SHIPMENTS = [
  {
    trackingCode: "SPID-240612-01",
    destination: "Kantor Cabang Bandung",
    status: "Dalam Perjalanan",
    variant: "transit",
  },
  {
    trackingCode: "SPID-240611-07",
    destination: "Kantor Pusat Jakarta",
    status: "Terkirim",
    variant: "done",
  },
  {
    trackingCode: "SPID-240610-12",
    destination: "Kantor Cabang Surabaya",
    status: "Menunggu Diproses",
    variant: "pending",
  },
];
const DUMMY_NOTIFICATIONS = [
  { text: "Kiriman SPID-240611-07 telah diterima.", unread: true },
  { text: "Komplain Anda telah ditanggapi oleh PIC.", unread: true },
  { text: "Kiriman SPID-240609-03 sedang dalam perjalanan.", unread: false },
];

export default function UserDashboardPage() {
  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="d-md-none px-3 mt-3">
          <div className="d-flex gap-3" style={{ gap: "0.75rem" }}>
            <StatTile value="4" label="Kiriman Aktif" />
            <StatTile value="2" label="Perlu Dikonfirmasi" />
          </div>
        </div>
        <div className="d-md-none px-3 mt-3">
          <CtaButtons />
        </div>
        <div className="d-md-none px-3 mt-4">
          <RecentShipments recentShipmentData={DUMMY_RECENT_SHIPMENTS} />
        </div>
        <div className="d-md-none px-3 mt-4 pb-3">
          <Notifications notificationData={DUMMY_NOTIFICATIONS} />
        </div>

        <div className="d-none d-md-block">
          <h1
            className="header-font fw-bold mb-4"
            style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
          >
            Dashboard
          </h1>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <div className="d-flex gap-3 mb-4">
                <StatTile value="4" label="Kiriman Aktif" />
                <StatTile value="2" label="Perlu Dikonfirmasi" />
              </div>

              <div className="mb-4">
                <CtaButtons />
              </div>

              <RecentShipments recentShipmentData={DUMMY_RECENT_SHIPMENTS} />
            </div>

            <div className="col-12 col-lg-4">
              <div className="kpi-card" style={{ padding: "1.25rem" }}>
                <Notifications notificationData={DUMMY_NOTIFICATIONS} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
