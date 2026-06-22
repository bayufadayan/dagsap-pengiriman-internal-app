import {
  Bell,
  ChevronRight,
  LayoutDashboard,
  Package,
  PackagePlus,
  Search,
  Truck,
} from "lucide-react";

import DashboardShell from "../components/DashboardShell";
import StatTile from "../components/StatTile";
import StatusStamp from "../components/StatusStamp";
import "@/styles/airmail.css";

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

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Kiriman Saya", icon: Package },
  { label: "Lacak Kiriman", icon: Truck },
];

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Halo,
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.2rem" }}
      >
        Bayu Pratama
      </h1>
    </div>
  );
}

function CtaButtons() {
  return (
    <div className="d-flex gap-2">
      <button
        type="button"
        className="btn d-flex align-items-center justify-content-center gap-2 flex-fill fw-medium"
        style={{
          backgroundColor: "var(--airmail-mid)",
          color: "var(--airmail-white)",
          borderRadius: "4px",
          border: "none",
          padding: "0.7rem",
        }}
      >
        <PackagePlus size={18} />
        Buat Pengiriman
      </button>
      <button
        type="button"
        className="btn d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          backgroundColor: "var(--airmail-white)",
          color: "var(--airmail-ink)",
          border: "1.5px solid var(--airmail-ink)",
          borderRadius: "4px",
          width: "48px",
        }}
        aria-label="Lacak kiriman"
      >
        <Search size={18} />
      </button>
    </div>
  );
}

function RecentShipments() {
  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-1">
        <h2
          className="header-font fw-bold mb-0"
          style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
        >
          Kiriman Terbaru
        </h2>
        <span className="body-font" style={{ color: "var(--airmail-mid)", fontSize: "0.82rem" }}>
          Lihat Semua
        </span>
      </div>

      <div>
        {DUMMY_RECENT_SHIPMENTS.map((shipment) => (
          <div
            key={shipment.trackingCode}
            className="tracking-row d-flex align-items-center justify-content-between"
          >
            <div className="d-flex align-items-center gap-2">
              <Package size={18} color="var(--airmail-ink)" style={{ opacity: 0.6 }} />
              <div>
                <div className="tracking-code">{shipment.trackingCode}</div>
                <div
                  className="body-font"
                  style={{ fontSize: "0.78rem", color: "var(--airmail-ink)", opacity: 0.65 }}
                >
                  {shipment.destination}
                </div>
              </div>
            </div>
            <StatusStamp label={shipment.status} variant={shipment.variant} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Notifications() {
  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-2">
        <Bell size={16} color="var(--airmail-ink)" />
        <h2
          className="header-font fw-bold mb-0"
          style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
        >
          Notifikasi
        </h2>
      </div>

      <div>
        {DUMMY_NOTIFICATIONS.map((notif, i) => (
          <div
            key={i}
            className="d-flex align-items-start gap-2 py-2"
            style={{
              borderBottom:
                i < DUMMY_NOTIFICATIONS.length - 1 ? "1px solid var(--airmail-pale)" : "none",
            }}
          >
            {notif.unread && (
              <span
                className="rounded-circle flex-shrink-0 mt-1"
                style={{ width: "6px", height: "6px", backgroundColor: "var(--airmail-mid)" }}
              />
            )}
            {!notif.unread && <span style={{ width: "6px" }} />}
            <p
              className="body-font mb-0"
              style={{
                fontSize: "0.85rem",
                color: "var(--airmail-ink)",
                opacity: notif.unread ? 1 : 0.6,
                fontWeight: notif.unread ? 500 : 400,
              }}
            >
              {notif.text}
            </p>
            <ChevronRight
              size={14}
              className="ms-auto flex-shrink-0 mt-1"
              color="var(--airmail-ink)"
              style={{ opacity: 0.4 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function UserDashboardPage() {
  return (
    <DashboardShell navItems={NAV_ITEMS} greeting={<Greeting />}>
      <div className="bg-white min-vh-100 min-vh-md-auto">
        {/* Top stripe + greeting — hanya tampil di mobile, karena di desktop greeting sudah di sidebar */}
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
          <RecentShipments />
        </div>
        <div className="d-md-none px-3 mt-4 pb-5">
          <Notifications />
        </div>

        {/* Desktop: grid 2 kolom, konten utama lebih lebar + panel notifikasi di kanan */}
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

              <RecentShipments />
            </div>

            <div className="col-12 col-lg-4">
              <div className="kpi-card" style={{ padding: "1.25rem" }}>
                <Notifications />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
