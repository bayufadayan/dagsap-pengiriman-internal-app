import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  MapPin,
  Package,
  QrCode,
  RotateCcw,
  Search,
  Send,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";

const DUMMY_SHIPMENTS = [
  {
    id: "1d197900-abf0-4d9d-b1b2-fd615820fce9",
    code: "SHP-20260618-001",
    sender_name: "Budi Santoso",
    recipient_name: "Siti Wijaya",
    originLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    destinationLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    currentLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    status: "pending",
    is_round_trip: true,
    notes: "Untuk Pabrik sentul dan di ttd",
    img_qrcode_url: "http://localhost:3000/uploads/qrcode-SHP-20260618-001.png",
    created_at: "2026-06-18T01:43:08.000Z",
  },
  {
    id: "74ee6d80-192b-4829-ba70-a5a33ae6c331",
    code: "SHP-20260617-003",
    sender_name: "Reza",
    recipient_name: "PIC Sentul",
    originLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    destinationLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    currentLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    status: "completed",
    is_round_trip: false,
    notes: "Pengembalian laptop setelah digunakan",
    img_qrcode_url: "http://localhost:3000/uploads/qrcode-SHP-20260617-003.png",
    created_at: "2026-06-17T16:28:28.000Z",
  },
  {
    id: "30121188-f88b-414e-9b7a-c6dce44466ed",
    code: "SHP-20260617-002",
    sender_name: "Budi Santoso",
    recipient_name: "Siti Wijaya",
    originLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    destinationLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    currentLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    status: "completed",
    is_round_trip: true,
    notes: "Untuk Pabrik sentul dan di ttd",
    img_qrcode_url: "http://localhost:3000/uploads/qrcode-SHP-20260617-002.png",
    created_at: "2026-06-17T16:27:34.000Z",
  },
  {
    id: "c14f8fb6-5e24-430a-9cf3-f72345ac58d7",
    code: "SHP-20260617-001",
    sender_name: "Budi Santoso",
    recipient_name: "Siti Wijaya",
    originLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    destinationLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    currentLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    status: "cancelled",
    is_round_trip: false,
    notes: "Untuk Pabrik sentul dan di ttd",
    img_qrcode_url: "http://localhost:3000/uploads/qrcode-SHP-20260617-001.png",
    created_at: "2026-06-17T07:32:58.000Z",
  },
];

function getStatusMeta(status) {
  const map = {
    pending: {
      label: "Menunggu Diproses",
      variant: "pending",
      icon: Clock3,
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Send,
    },
  };

  return map[status] || map.pending;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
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

function SearchBox() {
  return (
    <div
      className="d-flex align-items-center gap-2"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 6,
        minHeight: 44,
        padding: "0 0.75rem",
        backgroundColor: "#fff",
      }}
    >
      <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
      <input
        type="text"
        placeholder="Cari kode shipment, penerima, lokasi..."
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
  );
}

function StatusFilter({ activeFilter, onChange }) {
  const filters = [
    { key: "all", label: "Semua" },
    { key: "pending", label: "Pending" },
    { key: "completed", label: "Selesai" },
    { key: "cancelled", label: "Batal" },
  ];

  return (
    <div className="d-flex gap-2 overflow-auto pb-1">
      {filters.map((filter) => {
        const isActive = activeFilter === filter.key;

        return (
          <button
            key={filter.key}
            type="button"
            onClick={() => onChange(filter.key)}
            className="btn body-font fw-semibold flex-shrink-0"
            style={{
              backgroundColor: isActive ? "var(--airmail-mid)" : "#fff",
              color: isActive ? "var(--airmail-white)" : "var(--airmail-ink)",
              border: "1px solid var(--airmail-pale)",
              borderRadius: 999,
              padding: "0.45rem 0.85rem",
              fontSize: "0.78rem",
            }}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

function ShipmentCard({ shipment }) {
  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;

  return (
    <button
      type="button"
      className="tracking-row w-100 text-start border-0"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
            <span className="tracking-code">{shipment.code}</span>
            {shipment.is_round_trip && (
              <span
                className="d-inline-flex align-items-center gap-1 body-font fw-semibold"
                style={{
                  color: "var(--airmail-mid)",
                  backgroundColor: "var(--airmail-pale)",
                  borderRadius: 999,
                  padding: "0.22rem 0.5rem",
                  fontSize: "0.7rem",
                }}
              >
                <RotateCcw size={12} />
                Round Trip
              </span>
            )}
          </div>

          <div
            className="body-font fw-semibold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
          >
            {shipment.sender_name} → {shipment.recipient_name}
          </div>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-2 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}
      >
        <MapPin size={15} style={{ opacity: 0.65 }} />
        <span className="text-truncate">{shipment.originLocation.name}</span>
        <ArrowRight size={14} style={{ opacity: 0.5 }} />
        <span className="text-truncate">{shipment.destinationLocation.name}</span>
      </div>

      <div
        className="d-flex align-items-center justify-content-between gap-3 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div className="d-flex align-items-center gap-2">
          <StatusIcon size={16} color="var(--airmail-ink)" style={{ opacity: 0.7 }} />
          <span
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
          >
            Posisi: {shipment.currentLocation.name}
          </span>
        </div>

        <div
          className="d-flex align-items-center gap-1 body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          <CalendarDays size={14} />
          {formatDate(shipment.created_at)}
        </div>
      </div>
    </button>
  );
}

export default function MyShipmentPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredShipments =
    activeFilter === "all"
      ? DUMMY_SHIPMENTS
      : DUMMY_SHIPMENTS.filter((shipment) => shipment.status === activeFilter);

  const totalPending = DUMMY_SHIPMENTS.filter((item) => item.status === "pending").length;
  const totalCompleted = DUMMY_SHIPMENTS.filter((item) => item.status === "completed").length;
  const totalCancelled = DUMMY_SHIPMENTS.filter((item) => item.status === "cancelled").length;

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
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
                Riwayat pengiriman Anda
              </p>
              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                My Shipments
              </h1>
            </div>

            <button
              type="button"
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
              }}
            >
              <Package size={16} />
              Buat Shipment
            </button>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftCard className="mb-3">
                <div className="row g-2 align-items-center">
                  <div className="col-12 col-md-8">
                    <SearchBox />
                  </div>

                  <div className="col-12 col-md-4">
                    <button
                      type="button"
                      className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 44,
                        fontSize: "0.84rem",
                      }}
                    >
                      <Filter size={16} />
                      Filter Lanjutan
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <StatusFilter activeFilter={activeFilter} onChange={setActiveFilter} />
                </div>
              </SoftCard>

              <div className="d-flex flex-column gap-2">
                {filteredShipments.map((shipment) => (
                  <ShipmentCard key={shipment.id} shipment={shipment} />
                ))}
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <h2
                    className="header-font fw-bold mb-2"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Ringkasan Shipment
                  </h2>

                  <p
                    className="body-font mb-3"
                    style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                  >
                    Status pengiriman yang pernah Anda buat.
                  </p>

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">TOTAL</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Semua shipment
                        </div>
                      </div>
                      <strong style={{ color: "var(--airmail-ink)" }}>
                        {DUMMY_SHIPMENTS.length}
                      </strong>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">PENDING</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Menunggu proses
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--pending">{totalPending}</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">SELESAI</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Sudah diterima
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--done">{totalCompleted}</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">DIBATALKAN</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Tidak dilanjutkan
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--urgent">{totalCancelled}</span>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard
                  className="mt-3 d-none d-lg-block"
                  style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                >
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <QrCode size={16} color="var(--airmail-ink)" />
                    <div className="tracking-code">CATATAN</div>
                  </div>

                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                  >
                    Detail QR, tracking timeline, dan item barang bisa diarahkan ke halaman detail
                    shipment nanti.
                  </p>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
