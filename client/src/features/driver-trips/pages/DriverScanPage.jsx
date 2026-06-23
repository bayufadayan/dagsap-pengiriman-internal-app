import { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  PackageCheck,
  QrCode,
  ScanLine,
  Truck,
  X,
  Camera,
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
            {DUMMY_ACTIVE_TRIP.shipment_count} kiriman · Berangkat{" "}
            {formatTime(DUMMY_ACTIVE_TRIP.departed_at)}
          </span>
        </div>
      </div>
    </SoftCard>
  );
}

// --- Komponen Modal Sederhana ---
function SimpleModal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundColor: "rgba(0,0,0,0.6)",
        zIndex: 9999,
        padding: "1rem",
      }}
    >
      <div className="bg-white rounded p-3 w-100" style={{ maxWidth: 500, position: "relative" }}>
        <button
          onClick={onClose}
          className="btn position-absolute top-0 end-0 m-3 p-1"
          style={{ zIndex: 10 }}
        >
          <X size={24} color="var(--airmail-ink)" />
        </button>
        {children}
      </div>
    </div>
  );
}

// --- Komponen Area Kamera ---
function CameraView() {
  const [scanMode, setScanMode] = useState("pickup");

  return (
    <div className="d-flex flex-column align-items-center w-100">
      {/* Area Toggle Mode */}
      <div
        className="d-flex w-100 mb-3"
        style={{
          backgroundColor: "var(--airmail-pale)",
          borderRadius: 8,
          padding: 4,
        }}
      >
        <button
          className="btn flex-grow-1 fw-semibold"
          onClick={() => setScanMode("pickup")}
          style={{
            backgroundColor: scanMode === "pickup" ? "#fff" : "transparent",
            color: scanMode === "pickup" ? "var(--airmail-ink)" : "var(--airmail-mid)",
            border: "none",
            borderRadius: 6,
            boxShadow: scanMode === "pickup" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
            fontSize: "0.86rem",
            padding: "8px 0",
          }}
        >
          <Truck size={16} className="me-2" />
          Pickup
        </button>
        <button
          className="btn flex-grow-1 fw-semibold"
          onClick={() => setScanMode("delivery")}
          style={{
            backgroundColor: scanMode === "delivery" ? "#fff" : "transparent",
            color: scanMode === "delivery" ? "var(--airmail-ink)" : "var(--airmail-mid)",
            border: "none",
            borderRadius: 6,
            boxShadow: scanMode === "delivery" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
            fontSize: "0.86rem",
            padding: "8px 0",
          }}
        >
          <PackageCheck size={16} className="me-2" />
          Delivery
        </button>
      </div>

      {/* Tempat Kamera (Ganti dengan Komponen Scanner Asli) */}
      <div
        className="camera-placeholder d-flex flex-column align-items-center justify-content-center w-100 mb-3"
        style={{
          aspectRatio: "3/4",
          maxHeight: "60vh",
          backgroundColor: "#1a1a1a",
          borderRadius: 12,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Camera size={48} color="#fff" style={{ opacity: 0.3 }} className="mb-2" />
        <span style={{ color: "#fff", opacity: 0.5, fontSize: "0.85rem" }}>
          (Kamera Aktif Di Sini)
        </span>

        {/* Frame Target Scan */}
        <div
          className="position-absolute"
          style={{
            width: "60%",
            aspectRatio: "1/1",
            border: "2px dashed rgba(255,255,255,0.5)",
            borderRadius: 16,
          }}
        />
      </div>

      {/* Input Manual Fallback */}
      <div className="w-100">
        <div
          className="d-flex align-items-center gap-2"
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
            placeholder="Atau ketik kode box..."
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
      </div>
    </div>
  );
}

function ScannerPanel() {
  const [isMobile, setIsMobile] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Deteksi ukuran layar
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 992);
    handleResize(); // Cek saat mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <SoftCard style={{ minHeight: "100%", padding: isMobile ? "1rem" : "1.5rem" }}>
      {isMobile ? (
        // --- TAMPILAN MOBILE (FULL KAMERA) ---
        <div className="d-flex flex-column">
          <h2
            className="header-font fw-bold mb-3 text-center"
            style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
          >
            Pindai QR Box
          </h2>
          <CameraView />
        </div>
      ) : (
        // --- TAMPILAN DESKTOP (MODAL) ---
        <div className="d-flex flex-column align-items-center text-center py-4">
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
            className="header-font fw-bold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
          >
            Pindai QR Box
          </h2>
          <p
            className="body-font mb-4"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.62,
              fontSize: "0.84rem",
              maxWidth: 360,
            }}
          >
            Tampilan ini disiapkan untuk proses pickup box di lokasi asal dan scan delivery saat box
            sampai di lokasi tujuan.
          </p>

          <button
            onClick={() => setShowModal(true)}
            className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold px-4"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              minHeight: 44,
              fontSize: "0.9rem",
            }}
          >
            <Camera size={18} />
            Buka Scanner Kamera
          </button>

          <SimpleModal isOpen={showModal} onClose={() => setShowModal(false)}>
            <div className="pt-2">
              <h3 className="header-font fw-bold text-center mb-3" style={{ fontSize: "1.1rem" }}>
                Scanner QR
              </h3>
              <CameraView />
            </div>
          </SimpleModal>
        </div>
      )}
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
        <div
          key={`${log.code}-${log.time}`}
          className="tracking-row d-flex justify-content-between gap-3"
        >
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
