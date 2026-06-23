import {
  ArrowLeft,
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileImage,
  MapPin,
  Package,
  QrCode,
  RotateCcw,
  Send,
  UserRound,
  XCircle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";

const DUMMY_SHIPMENT = {
  id: "1d197900-abf0-4d9d-b1b2-fd615820fce9",
  code: "SHP-20260618-001",
  sender_name: "Budi Santoso",
  sender_phone: null,
  recipient_name: "Siti Wijaya",
  recipient_phone: null,
  status: "pending",
  is_round_trip: true,
  img_qrcode_url: "http://localhost:3000/uploads/qrcode-SHP-20260618-001.png",
  confirmed_at: null,
  completed_at: null,
  cancelled_at: null,
  notes: "Untuk Pabrik sentul dan di ttd",
  created_at: "2026-06-18T01:43:08.000Z",
  updated_at: "2026-06-18T01:47:25.000Z",
  originLocation: {
    name: "PABRIK SENTUL",
    code: "FAC-STL",
    type: "factory",
    address:
      "Leuwinutug, Jl. Olympic Raya No.Kav. H-3, Kawasan Industri, Sentul, Kec. Citeureup, Kabupaten Bogor, Jawa Barat 16810",
  },
  destinationLocation: {
    name: "GRAND WIJAYA",
    code: "OFC-GWJ",
    type: "office",
    address:
      "Grand Wijaya Center, Jl. Wijaya II Blok F 83 B, RT.6/RW.1, Pulo, Kec. Kby. Baru, Kota Jakarta Selatan, DKI Jakarta 12160",
  },
  currentLocation: {
    name: "PABRIK SENTUL",
    code: "FAC-STL",
    type: "factory",
  },
  currentBox: null,
  currentDriverTrip: null,
  items: [
    {
      id: "3474a16e-ef2a-4aac-8ac5-a5fd6ee30555",
      item_name: "Laporan Penjualan",
      quantity: 1,
      description: null,
      img_item_url: "http://localhost:3000/uploads/test-image-3.png",
    },
    {
      id: "3e744968-bf02-4269-95af-22f0883f7305",
      item_name: "Dokumen Kontrak Konsumen Deposit",
      quantity: 1,
      description: "Map coklat",
      img_item_url: "http://localhost:3000/uploads/test-image-3.png",
    },
  ],
  deliveryProofs: [],
  complaints: [],
};

function getStatusMeta(status) {
  const map = {
    pending: {
      label: "Menunggu Diproses",
      variant: "pending",
      icon: Clock3,
      description: "Shipment sudah dibuat dan menunggu diproses oleh PIC.",
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
      description: "Shipment sudah diterima dan diselesaikan.",
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
      description: "Shipment tidak dilanjutkan.",
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Send,
      description: "Shipment sedang dibawa ke lokasi tujuan.",
    },
  };

  return map[status] || map.pending;
}

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="d-flex align-items-start gap-2 mb-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={17} strokeWidth={2.1} />
      </div>

      <div>
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          {title}
        </h2>
        {description && (
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="tracking-row">
      <div className="tracking-code mb-1">{label}</div>
      <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
        {value || "-"}
      </div>
    </div>
  );
}

function RoutePoint({ title, location, isCurrent }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.9rem",
        backgroundColor: isCurrent ? "rgba(234, 241, 251, 0.55)" : "#fff",
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-2">
        <MapPin size={15} color="var(--airmail-ink)" />
        <span className="tracking-code">{title}</span>
      </div>

      <h3
        className="header-font fw-bold mb-1"
        style={{ color: "var(--airmail-ink)", fontSize: "0.95rem" }}
      >
        {location.name}
      </h3>

      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
      >
        {location.code} · {location.type}
      </p>
    </div>
  );
}

function ItemCard({ item, index }) {
  return (
    <div
      className="tracking-row d-flex align-items-center justify-content-between gap-3"
      style={{ borderRadius: 8 }}
    >
      <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <FileImage size={19} />
        </div>

        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">ITEM {String(index + 1).padStart(2, "0")}</div>
          <div
            className="body-font fw-semibold text-truncate"
            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
          >
            {item.item_name}
          </div>
          <div
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
          >
            Qty {item.quantity}
            {item.description ? ` · ${item.description}` : ""}
          </div>
        </div>
      </div>

      <button
        type="button"
        className="btn d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          border: "1px solid var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <FileImage size={15} />
      </button>
    </div>
  );
}

export default function DetailShipmentPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const shipment = DUMMY_SHIPMENT;
  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;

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
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn d-inline-flex align-items-center gap-2 fw-semibold mb-2"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 38,
                  fontSize: "0.8rem",
                }}
              >
                <ArrowLeft size={15} />
                Kembali
              </button>

              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Detail shipment / {id}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1
                  className="header-font fw-bold mb-0"
                  style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
                >
                  {shipment.code}
                </h1>

                <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
                  {statusMeta.label}
                </span>
              </div>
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
              <QrCode size={16} />
              Lihat QR
            </button>
          </div>

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-start gap-3">
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    backgroundColor: "var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                  }}
                >
                  <StatusIcon size={21} />
                </div>

                <div>
                  <div className="tracking-code mb-1">STATUS SAAT INI</div>
                  <h2
                    className="header-font fw-bold mb-1"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    {statusMeta.label}
                  </h2>
                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                  >
                    {statusMeta.description}
                  </p>
                </div>
              </div>

              {shipment.is_round_trip && (
                <span
                  className="d-inline-flex align-items-center gap-1 body-font fw-semibold align-self-start align-self-md-center"
                  style={{
                    color: "var(--airmail-mid)",
                    backgroundColor: "var(--airmail-pale)",
                    borderRadius: 999,
                    padding: "0.4rem 0.7rem",
                    fontSize: "0.76rem",
                  }}
                >
                  <RotateCcw size={14} />
                  Round Trip
                </span>
              )}
            </div>
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <SectionTitle
                    icon={MapPin}
                    title="Rute Pengiriman"
                    description="Asal, tujuan, dan posisi shipment saat ini."
                  />

                  <div className="row g-3 align-items-stretch">
                    <div className="col-12 col-md-5">
                      <RoutePoint title="ASAL" location={shipment.originLocation} />
                    </div>

                    <div className="col-12 col-md-2 d-flex align-items-center justify-content-center">
                      <ArrowRight size={22} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />
                    </div>

                    <div className="col-12 col-md-5">
                      <RoutePoint title="TUJUAN" location={shipment.destinationLocation} />
                    </div>
                  </div>

                  <div className="mt-3">
                    <RoutePoint
                      title="POSISI SAAT INI"
                      location={shipment.currentLocation}
                      isCurrent
                    />
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={UserRound}
                    title="Pengirim & Penerima"
                    description="Informasi pihak yang terlibat dalam shipment."
                  />

                  <div className="row g-2">
                    <div className="col-12 col-md-6">
                      <InfoRow label="PENGIRIM" value={shipment.sender_name} />
                    </div>
                    <div className="col-12 col-md-6">
                      <InfoRow label="NO. HP PENGIRIM" value={shipment.sender_phone || "-"} />
                    </div>
                    <div className="col-12 col-md-6">
                      <InfoRow label="PENERIMA" value={shipment.recipient_name} />
                    </div>
                    <div className="col-12 col-md-6">
                      <InfoRow label="NO. HP PENERIMA" value={shipment.recipient_phone || "-"} />
                    </div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={Package}
                    title="Item Barang"
                    description={`${shipment.items.length} item terdaftar pada shipment ini.`}
                  />

                  <div className="d-flex flex-column gap-2">
                    {shipment.items.map((item, index) => (
                      <ItemCard key={item.id} item={item} index={index} />
                    ))}
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={CalendarDays}
                    title="Catatan & Waktu"
                    description="Catatan pengiriman dan informasi waktu sistem."
                  />

                  <div
                    className="body-font mb-3"
                    style={{
                      color: "var(--airmail-ink)",
                      backgroundColor: "rgba(234, 241, 251, 0.45)",
                      border: "1px solid var(--airmail-pale)",
                      borderRadius: 8,
                      padding: "0.9rem",
                      fontSize: "0.86rem",
                    }}
                  >
                    {shipment.notes || "Tidak ada catatan."}
                  </div>

                  <div className="row g-2">
                    <div className="col-12 col-md-6">
                      <InfoRow label="DIBUAT" value={formatDate(shipment.created_at)} />
                    </div>
                    <div className="col-12 col-md-6">
                      <InfoRow label="DIPERBARUI" value={formatDate(shipment.updated_at)} />
                    </div>
                    <div className="col-12 col-md-6">
                      <InfoRow label="DIKONFIRMASI" value={formatDate(shipment.confirmed_at)} />
                    </div>
                    <div className="col-12 col-md-6">
                      <InfoRow label="SELESAI" value={formatDate(shipment.completed_at)} />
                    </div>
                  </div>
                </SoftCard>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <SectionTitle
                    icon={QrCode}
                    title="QR Shipment"
                    description="Kode QR untuk proses scan shipment."
                  />

                  <div
                    className="d-flex align-items-center justify-content-center mb-3"
                    style={{
                      border: "1px dashed var(--airmail-mid)",
                      borderRadius: 10,
                      minHeight: 220,
                      backgroundColor: "rgba(234, 241, 251, 0.35)",
                    }}
                  >
                    <div className="text-center">
                      <QrCode size={82} color="var(--airmail-ink)" strokeWidth={1.55} />
                      <div className="tracking-code mt-2">{shipment.code}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                    style={{
                      backgroundColor: "var(--airmail-mid)",
                      color: "var(--airmail-white)",
                      borderRadius: 6,
                      border: "none",
                      minHeight: 46,
                      fontSize: "0.86rem",
                    }}
                  >
                    <QrCode size={16} />
                    Buka QR Code
                  </button>
                </SoftCard>

                <SoftCard className="mt-3">
                  <SectionTitle
                    icon={Box}
                    title="Info Perjalanan"
                    description="Box dan trip driver akan muncul saat shipment sudah diproses."
                  />

                  <div className="d-flex flex-column gap-2">
                    <InfoRow
                      label="BOX SAAT INI"
                      value={shipment.currentBox?.code || "Belum masuk box"}
                    />
                    <InfoRow
                      label="DRIVER TRIP"
                      value={shipment.currentDriverTrip?.code || "Belum ada driver trip"}
                    />
                    <InfoRow
                      label="BUKTI TERIMA"
                      value={`${shipment.deliveryProofs.length} bukti`}
                    />
                    <InfoRow label="KOMPLAIN" value={`${shipment.complaints.length} komplain`} />
                  </div>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
