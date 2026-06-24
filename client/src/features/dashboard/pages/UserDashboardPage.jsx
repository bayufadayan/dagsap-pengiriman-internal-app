import MainLayout from "@/layouts/MainLayout";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileWarning,
  Info,
  Loader2,
  MapPin,
  PackageCheck,
  PackagePlus,
  PackageSearch,
  PackageX,
  Truck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "@/stores/authStore";

// CONSTANTS
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";

// API / QUERY
import { useDashboardUserQuery } from "@/features/dashboard/hooks/useDashboardQueries";

// ---------------------------------------------------------------------------
// STATIC DATA (bukan dari API — aksi cepat & info statis tetap hardcoded)
// ---------------------------------------------------------------------------

const QUICK_ACTIONS = [
  {
    label: "Buat Kiriman Baru",
    description: "Ajukan permintaan pengiriman",
    icon: PackagePlus,
    path: "/user/create-shipment",
  },
  {
    label: "Riwayat Kiriman",
    description: "Lihat semua kiriman Anda",
    icon: Clock3,
    path: "/user/shipments",
  },
  {
    label: "Lacak Kiriman",
    description: "Cek status & posisi kiriman",
    icon: PackageSearch,
    path: "/user/tracking",
  },
  {
    label: "Buat Komplain",
    description: "Laporkan masalah kiriman",
    icon: FileWarning,
    path: "/user/complaints/create",
  },
];

const INFO_ITEMS = [
  {
    icon: CalendarClock,
    title: "Jam Operasional Pickup",
    description: "Senin – Jumat, 08:00 – 17:00 WIB",
  },
  {
    icon: MapPin,
    title: "Titik Pickup Terdekat",
    description: "Lobby utama, lantai 1, setiap lokasi",
  },
  {
    icon: Info,
    title: "Pengajuan H-1",
    description: "Ajukan kiriman minimal 1 hari sebelum pickup",
  },
];

// ---------------------------------------------------------------------------
// STATUS MAPPING (label & warna badge berdasarkan status dari backend)
// ---------------------------------------------------------------------------

function getStatusMeta(status) {
  const map = {
    pending: { label: "Menunggu Diproses", variant: "pending" },
    at_origin: { label: "Di Lokasi Asal", variant: "pending" },
    boxed: { label: "Dalam Box", variant: "pending" },
    ready_for_pickup: { label: "Siap Diambil", variant: "pending" },
    picked_up: { label: "Diambil Driver", variant: "transit" },
    in_transit: { label: "Dalam Perjalanan", variant: "transit" },
    at_location: { label: "Sudah Tiba", variant: "transit" },
    delivered: { label: "Terkirim", variant: "done" },
    confirmed: { label: "Dikonfirmasi", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    return_requested: { label: "Permintaan Retur", variant: "urgent" },
    returning: { label: "Dalam Pengembalian", variant: "urgent" },
    cancelled: { label: "Dibatalkan", variant: "urgent" },
  };

  return map[status] || { label: status || "-", variant: "pending" };
}

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

// ---------------------------------------------------------------------------
// SMALL PRESENTATIONAL HELPERS
// ---------------------------------------------------------------------------

function Greeting() {
  const user = useAuthStore((state) => state.user);
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.82rem" }}
      >
        Selamat datang kembali,
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.15rem" }}
      >
        {user?.name || ""}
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

function SectionTitle({ icon: Icon, title, description, action }) {
  return (
    <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
      <div className="d-flex align-items-start gap-2">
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

      {action}
    </div>
  );
}

function EmptyState({ icon: Icon, text }) {
  return (
    <div className="text-center py-4">
      <Icon size={36} color="var(--airmail-ink)" style={{ opacity: 0.35 }} />
      <p
        className="body-font mb-0 mt-2"
        style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.84rem" }}
      >
        {text}
      </p>
    </div>
  );
}

function getToneColors(tone) {
  const map = {
    info: { bg: "var(--airmail-pale)", fg: "var(--airmail-ink)" },
    done: { bg: "rgba(46, 125, 90, 0.12)", fg: "#2e7d5a" },
    transit: { bg: "rgba(8, 56, 138, 0.1)", fg: "var(--airmail-mid)" },
    urgent: { bg: "rgba(200, 72, 42, 0.1)", fg: "#c8482a" },
  };

  return map[tone] || map.info;
}

// ---------------------------------------------------------------------------
// STAT TILE (4 kartu statistik, full width) — sumber: data.stats
// ---------------------------------------------------------------------------

function StatTile({ label, value, icon: Icon, tone }) {
  const colors = getToneColors(tone);

  return (
    <div
      className="kpi-card d-flex flex-column gap-2"
      style={{
        padding: "0.95rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        boxShadow: "none",
        minWidth: 0,
      }}
    >
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 32,
          height: 32,
          borderRadius: 6,
          backgroundColor: colors.bg,
          color: colors.fg,
        }}
      >
        <Icon size={16} strokeWidth={2.1} />
      </div>

      <div>
        <div
          className="header-font fw-bold"
          style={{ color: "var(--airmail-ink)", fontSize: "1.3rem", lineHeight: 1.1 }}
        >
          {value}
        </div>
        <div
          className="body-font text-truncate"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.74rem" }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}

function StatsGrid({ stats }) {
  const tiles = [
    {
      key: "active_shipments",
      label: "Kiriman Aktif",
      value: stats?.active_shipments ?? 0,
      icon: Truck,
      tone: "info",
    },
    {
      key: "complete_shipments",
      label: "Kiriman Selesai",
      value: stats?.complete_shipments ?? 0,
      icon: CheckCircle2,
      tone: "done",
    },
    {
      key: "incoming_shipments",
      label: "Kiriman Datang",
      value: stats?.incoming_shipments ?? 0,
      icon: PackageCheck,
      tone: "transit",
    },
    {
      key: "issued_shipments",
      label: "Kiriman Bermasalah",
      value: stats?.issued_shipments ?? 0,
      icon: AlertTriangle,
      tone: "urgent",
    },
  ];

  return (
    <div
      className="d-grid"
      style={{
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: "0.65rem",
      }}
    >
      {tiles.map((tile) => (
        <StatTile
          key={tile.key}
          label={tile.label}
          value={tile.value}
          icon={tile.icon}
          tone={tile.tone}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// SECTION A — Kiriman Datang (horizontal scroll) + Kiriman Terbaru
// sumber: data.incoming_shipment & data.recent_shipment
// ---------------------------------------------------------------------------

function IncomingShipmentCard({ shipment }) {
  const statusMeta = getStatusMeta(shipment.status);

  return (
    <div
      className="flex-shrink-0"
      style={{
        width: 230,
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.9rem",
        backgroundColor: "#fff",
      }}
    >
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <span className="tracking-code">{shipment.code}</span>
        <div
          className="d-flex align-items-center justify-content-center flex-shrink-0"
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            backgroundColor: "var(--airmail-pale)",
            color: "var(--airmail-ink)",
          }}
        >
          <PackageCheck size={14} />
        </div>
      </div>

      <div
        className="body-font fw-semibold mb-1 text-truncate"
        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
      >
        Dari {shipment.sender_name || "-"}
      </div>

      <div
        className="body-font mb-2 text-truncate"
        style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.76rem" }}
      >
        {shipment.origin_location?.name || "-"}
      </div>

      <span className={`status-stamp status-stamp--${statusMeta.variant}`}>{statusMeta.label}</span>
    </div>
  );
}

function IncomingShipmentsCarousel({ shipments }) {
  return (
    <SoftCard>
      <SectionTitle
        icon={PackageCheck}
        title="Kiriman Datang"
        description="Kiriman yang sedang menuju lokasi Anda."
      />

      {shipments.length === 0 ? (
        <EmptyState icon={PackageCheck} text="Belum ada data kiriman datang." />
      ) : (
        <div
          className="d-flex gap-2 pb-1"
          style={{
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {shipments.map((shipment) => (
            <div key={shipment.id} style={{ scrollSnapAlign: "start" }}>
              <IncomingShipmentCard shipment={shipment} />
            </div>
          ))}
        </div>
      )}
    </SoftCard>
  );
}

function RecentShipmentRow({ shipment }) {
  const navigate = useNavigate();
  const statusMeta = getStatusMeta(shipment.status);

  return (
    <button
      type="button"
      onClick={() => navigate(`/user/shipments/${shipment.id}`)}
      className="tracking-row d-flex align-items-center justify-content-between gap-3 w-100 text-start border-0 bg-transparent"
    >
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{shipment.code}</div>
        <div
          className="body-font fw-semibold text-truncate"
          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
        >
          {shipment.destination_location?.name || "-"}
        </div>
        <div
          className="body-font text-truncate"
          style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.74rem" }}
        >
          {shipment.recipient_name} · {formatDate(shipment.created_at)}
        </div>
      </div>

      <span className={`status-stamp status-stamp--${statusMeta.variant} flex-shrink-0`}>
        {statusMeta.label}
      </span>
    </button>
  );
}

function RecentShipments({ shipments }) {
  const navigate = useNavigate();

  return (
    <SoftCard>
      <SectionTitle
        icon={Clock3}
        title="Kiriman Terbaru"
        description="Aktivitas pengiriman terakhir Anda."
        action={
          <button
            type="button"
            onClick={() => navigate("/user/shipments")}
            className="btn d-flex align-items-center gap-1 fw-semibold flex-shrink-0"
            style={{
              color: "var(--airmail-mid)",
              border: "none",
              background: "transparent",
              fontSize: "0.78rem",
              padding: "0.3rem 0.4rem",
            }}
          >
            Lihat Semua
            <ArrowRight size={14} />
          </button>
        }
      />

      {shipments.length === 0 ? (
        <EmptyState icon={Clock3} text="Belum ada riwayat kiriman." />
      ) : (
        <div className="d-flex flex-column gap-2">
          {shipments.slice(0, 5).map((shipment) => (
            <RecentShipmentRow key={shipment.id} shipment={shipment} />
          ))}
        </div>
      )}
    </SoftCard>
  );
}

// ---------------------------------------------------------------------------
// SECTION B — Aksi Cepat + Informasi Penting (statis)
// ---------------------------------------------------------------------------

function QuickActionButton({ action }) {
  const navigate = useNavigate();
  const Icon = action.icon;

  return (
    <button
      type="button"
      onClick={() => navigate(action.path)}
      className="d-flex align-items-center gap-3 w-100 text-start border-0 bg-transparent"
      style={{
        padding: "0.75rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
      }}
    >
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 38,
          height: 38,
          borderRadius: 8,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={18} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div
          className="body-font fw-semibold text-truncate"
          style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
        >
          {action.label}
        </div>
        <div
          className="body-font text-truncate"
          style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.76rem" }}
        >
          {action.description}
        </div>
      </div>
    </button>
  );
}

function QuickActions({ actions }) {
  return (
    <SoftCard>
      <SectionTitle
        icon={PackagePlus}
        title="Aksi Cepat"
        description="Pintasan untuk tugas yang sering dilakukan."
      />

      <div className="d-flex flex-column gap-2">
        {actions.map((action) => (
          <QuickActionButton key={action.label} action={action} />
        ))}
      </div>
    </SoftCard>
  );
}

function InfoRow({ item }) {
  const Icon = item.icon;

  return (
    <div className="tracking-row d-flex align-items-start gap-3">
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
        <Icon size={16} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div
          className="body-font fw-semibold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {item.title}
        </div>
        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}
        >
          {item.description}
        </div>
      </div>
    </div>
  );
}

function ImportantInfo({ items }) {
  return (
    <SoftCard>
      <SectionTitle
        icon={Info}
        title="Informasi Penting"
        description="Hal-hal yang perlu Anda ketahui sebelum mengirim."
      />

      <div className="d-flex flex-column gap-2">
        {items.map((item) => (
          <InfoRow key={item.title} item={item} />
        ))}
      </div>
    </SoftCard>
  );
}

// ---------------------------------------------------------------------------
// LOADING & ERROR STATES
// ---------------------------------------------------------------------------

function DashboardLoading() {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <Loader2 size={28} className="spin" color="var(--airmail-ink)" style={{ opacity: 0.5 }} />
      <p
        className="body-font mb-0 mt-3"
        style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.86rem" }}
      >
        Memuat data dashboard...
      </p>
    </div>
  );
}

function DashboardError({ onRetry }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
      <PackageX size={36} color="#c8482a" style={{ opacity: 0.7 }} />
      <p
        className="body-font fw-semibold mb-1 mt-3"
        style={{ color: "var(--airmail-ink)", fontSize: "0.9rem" }}
      >
        Gagal memuat data dashboard
      </p>
      <p
        className="body-font mb-3"
        style={{ color: "var(--airmail-ink)", opacity: 0.6, fontSize: "0.82rem" }}
      >
        Periksa koneksi Anda dan coba lagi.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="btn fw-semibold"
        style={{
          backgroundColor: "var(--airmail-mid)",
          color: "var(--airmail-white)",
          borderRadius: 6,
          border: "none",
          padding: "0.55rem 1.1rem",
          fontSize: "0.84rem",
        }}
      >
        Coba Lagi
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PAGE
// ---------------------------------------------------------------------------

export default function UserDashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboardUserQuery();

  const dashboard = data?.data;
  const stats = dashboard?.stats;
  const recentShipments = dashboard?.recent_shipment || [];
  const incomingShipments = dashboard?.incoming_shipment || [];

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <h1
            className="header-font fw-bold mb-4 d-none d-md-block"
            style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
          >
            Dashboard
          </h1>

          {isLoading && <DashboardLoading />}

          {isError && !isLoading && <DashboardError onRetry={refetch} />}

          {!isLoading && !isError && (
            <>
              {/* STAT CARDS — full width, 4 kolom di semua breakpoint */}
              <div className="mb-4">
                <StatsGrid stats={stats} />
              </div>

              {/* SECTION A / SECTION B */}
              <div className="row g-4">
                <div className="col-12 col-lg-8">
                  <div className="d-flex flex-column gap-3">
                    <IncomingShipmentsCarousel shipments={incomingShipments} />
                    <RecentShipments shipments={recentShipments} />
                  </div>
                </div>

                <div className="col-12 col-lg-4">
                  <div className="d-flex flex-column gap-3">
                    <QuickActions actions={QUICK_ACTIONS} />
                    <ImportantInfo items={INFO_ITEMS} />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
