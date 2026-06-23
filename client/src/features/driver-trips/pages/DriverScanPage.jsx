import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  PackageCheck,
  QrCode,
  ScanLine,
  Truck,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";

const DUMMY_ACTIVE_TRIP = {
  id: "ff435cfc-3a90-4f7c-832f-51f949f8d587",
  code: "TRIP-20260617-001",
  status: "departed",
  box: {
    id: "37261c88-14da-4fc1-ba50-f4e79468104f",
    code: "BOX-20260617-STL-001",
    status: "picked_up",
    box_date: "2026-06-17",
  },
  fromLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
  toLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
  shipment_count: 8,
  departed_at: "2026-06-17T15:31:30.000Z",
  arrived_at: null,
};

const DUMMY_SCAN_LOGS = [
  {
    code: "BOX-20260617-STL-001",
    label: "Pickup box berhasil dipindai",
    time: "15:31",
    variant: "done",
  },
  {
    code: "TRIP-20260617-001",
    label: "Tujuan trip ditetapkan ke Grand Wijaya",
    time: "15:30",
    variant: "transit",
  },
  {
    code: "BOX-20260617-STL-001",
    label: "Box siap dibawa driver",
    time: "15:28",
    variant: "pending",
  },
];

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Mode Driver
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Scan Box
      </h1>
    </div>
  );
}

function SoftCard({ children, className = "", style }) {
  return (
    <div
      className={`kpi-card ${className}`}
      style={{
        padding: "1.15rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        boxShadow: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function formatTime(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function StatusStamp({ status }) {
  const map = {
    preparing: { label: "Menyiapkan", variant: "pending" },
    departed: { label: "Dalam Perjalanan", variant: "transit" },
    arrived: { label: "Tiba Tujuan", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Dibatalkan", variant: "urgent" },
  };

  const meta = map[status] || map.preparing;

  return <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>;
}

function RouteSummary() {
  return (
    <SoftCard>
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div>
          <div className="tracking-code mb-1">{DUMMY_ACTIVE_TRIP.code}</div>
          <h2
            className="header-font fw-bold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
          >
            {DUMMY_ACTIVE_TRIP.box.code}
          </h2>
          <div
            className="d-flex align-items-center gap-2 body-font flex-wrap"
            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
          >
            <MapPin size={15} style={{ opacity: 0.65 }} />
            <span>{DUMMY_ACTIVE_TRIP.fromLocation.name}</span>
            <ArrowRight size={14} style={{ opacity: 0.5 }} />
            <span>{DUMMY_ACTIVE_TRIP.toLocation.name}</span>
          </div>
        </div>

        <div className="d-flex flex-column align-items-start align-items-md-end gap-2">
          <StatusStamp status={DUMMY_ACTIVE_TRIP.status} />
          <span
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
          >
            {DUMMY_ACTIVE_TRIP.shipment_count} kiriman · Berangkat {formatTime(DUMMY_ACTIVE_TRIP.departed_at)}
          </span>
        </div>
      </div>
    </SoftCard>
  );
}

function ScannerPanel() {
  return (
    <SoftCard style={{ minHeight: "100%" }}>
      <div className="d-flex flex-column align-items-center text-center py-3 py-md-4">
        <div
          className="d-flex align-items-center justify-content-center mb-3"
          style={{
            width: 112,
            height: 112,
            borderRadius: 16,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
            border: "1px dashed var(--airmail-mid)",
          }}
        >
          <QrCode size={58} strokeWidth={1.8} />
        </div>

        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
        >
          Pindai QR Box
        </h2>
        <p
          className="body-font mb-4"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem", maxWidth: 360 }}
        >
          Tampilan ini disiapkan untuk proses pickup box di lokasi asal dan scan delivery saat box
          sampai di lokasi tujuan.
        </p>

        <div className="w-100" style={{ maxWidth: 440 }}>
          <div
            className="d-flex align-items-center gap-2 mb-3"
            style={{
              border: "1px solid var(--airmail-pale)",
              borderRadius: 6,
              minHeight: 46,
              padding: "0 0.8rem",
              backgroundColor: "#fff",
            }}
          >
            <ScanLine size={16} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
            <input
              type="text"
              placeholder="Tempel kode QR / kode box di sini"
              className="border-0 body-font flex-grow-1"
              style={{
                color: "var(--airmail-ink)",
                fontSize: "0.86rem",
                minWidth: 0,
                outline: "none",
                boxShadow: "none",
              }}
            />
          </div>

          <div className="row g-2">
            <div className="col-12 col-md-6">
              <button
                type="button"
                className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  color: "var(--airmail-white)",
                  borderRadius: 6,
                  border: "none",
                  minHeight: 44,
                  fontSize: "0.84rem",
                }}
              >
                <Truck size={16} />
                Scan Pickup
              </button>
            </div>
            <div className="col-12 col-md-6">
              <button
                type="button"
                className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                style={{
                  color: "var(--airmail-ink)",
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 6,
                  minHeight: 44,
                  fontSize: "0.84rem",
                }}
              >
                <PackageCheck size={16} />
                Scan Delivery
              </button>
            </div>
          </div>
        </div>
      </div>
    </SoftCard>
  );
}

function ScanRules() {
  const rules = [
    "Pastikan kode box sesuai dengan trip yang sedang aktif.",
    "Gunakan Scan Pickup saat mengambil box dari lokasi asal.",
    "Gunakan Scan Delivery saat box sudah sampai di lokasi tujuan.",
  ];

  return (
    <SoftCard>
      <div className="d-flex align-items-center gap-2 mb-3">
        <CheckCircle2 size={17} color="var(--airmail-ink)" />
        <h2
          className="header-font fw-bold mb-0"
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          Checklist Scan
        </h2>
      </div>

      <div className="d-flex flex-column gap-2">
        {rules.map((rule, index) => (
          <div key={rule} className="tracking-row d-flex align-items-start gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center flex-shrink-0 body-font fw-bold"
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                backgroundColor: "var(--airmail-pale)",
                color: "var(--airmail-ink)",
                fontSize: "0.72rem",
              }}
            >
              {index + 1}
            </span>
            <span
              className="body-font"
              style={{ color: "var(--airmail-ink)", fontSize: "0.82rem", opacity: 0.72 }}
            >
              {rule}
            </span>
          </div>
        ))}
      </div>
    </SoftCard>
  );
}

function ScanLog() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center gap-2 mb-3">
        <Clock3 size={17} color="var(--airmail-ink)" />
        <h2
          className="header-font fw-bold mb-0"
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          Riwayat Scan Hari Ini
        </h2>
      </div>

      {DUMMY_SCAN_LOGS.map((log) => (
        <div key={`${log.code}-${log.time}`} className="tracking-row d-flex justify-content-between gap-3">
          <div>
            <div className="tracking-code mb-1">{log.code}</div>
            <div
              className="body-font"
              style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
            >
              {log.label}
            </div>
          </div>
          <span className={`status-stamp status-stamp--${log.variant}`}>{log.time}</span>
        </div>
      ))}
    </SoftCard>
  );
}

export default function DriverScanPage() {
  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Pickup dan delivery box
              </p>
              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Scan Box Driver
              </h1>
            </div>
          </div>

          <div className="mb-4">
            <RouteSummary />
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-7">
              <ScannerPanel />
            </div>
            <div className="col-12 col-lg-5">
              <div className="d-flex flex-column gap-3">
                <ScanRules />
                <ScanLog />
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
