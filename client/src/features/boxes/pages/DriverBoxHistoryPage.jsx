import { ArrowRight, CalendarDays, MapPin, Package, Search, Truck } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import BoxIllustration from "@/features/dashboard/components/BoxIllustration";
import StatTile from "@/features/dashboard/components/StatTile";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";

const DUMMY_BOX_HISTORY = [
  {
    id: "37261c88-14da-4fc1-ba50-f4e79468104f",
    code: "BOX-20260617-STL-001",
    status: "completed",
    itemCount: 8,
    fromLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    toLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    trip: { code: "TRIP-20260617-001", departed_at: "2026-06-17T15:31:30.000Z", completed_at: "2026-06-17T15:33:51.000Z" },
  },
  {
    id: "7fb18c9c-a91d-4c4f-89d8-ef7d7c0fe228",
    code: "BOX-20260617-GWJ-002",
    status: "completed",
    itemCount: 5,
    fromLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    toLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    trip: { code: "TRIP-20260617-002", departed_at: "2026-06-17T10:20:00.000Z", completed_at: "2026-06-17T11:05:00.000Z" },
  },
  {
    id: "5d111a98-4572-4e34-b8f8-4d661f5fd8ad",
    code: "BOX-20260616-STL-001",
    status: "completed",
    itemCount: 7,
    fromLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    toLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    trip: { code: "TRIP-20260616-004", departed_at: "2026-06-16T14:10:00.000Z", completed_at: "2026-06-16T15:02:00.000Z" },
  },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>
        Riwayat
      </p>
      <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>
        Box Driver
      </h1>
    </div>
  );
}

function SoftCard({ children, className = "", style }) {
  return (
    <div className={`kpi-card ${className}`} style={{ padding: "1.15rem", borderRadius: 8, border: "1px solid var(--airmail-pale)", boxShadow: "none", ...style }}>
      {children}
    </div>
  );
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function getBoxStatusMeta(status) {
  const map = {
    open: { label: "Open", variant: "pending" },
    locked: { label: "Terkunci", variant: "pending" },
    picked_up: { label: "Dibawa", variant: "transit" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Dibatalkan", variant: "urgent" },
  };
  return map[status] || map.open;
}

function SearchBox() {
  return (
    <div className="d-flex align-items-center gap-2" style={{ border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 44, padding: "0 0.75rem", backgroundColor: "#fff" }}>
      <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
      <input type="text" placeholder="Cari kode box, trip, atau lokasi..." className="border-0 body-font flex-grow-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem", minWidth: 0, outline: "none", boxShadow: "none" }} />
    </div>
  );
}

function BoxHistoryCard({ box }) {
  const meta = getBoxStatusMeta(box.status);

  return (
    <button type="button" className="tracking-row w-100 text-start border-0" style={{ backgroundColor: "#fff", borderRadius: 8, padding: "1rem" }}>
      <div className="row g-3 align-items-center">
        <div className="col-12 col-md-3 col-lg-2">
          <div className="border" style={{ borderColor: "var(--airmail-pale)", borderRadius: 4 }}>
            <BoxIllustration boxCode={box.code} itemCount={box.itemCount} status="carried" />
          </div>
        </div>

        <div className="col-12 col-md-9 col-lg-10">
          <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap mb-2">
            <div>
              <div className="tracking-code mb-1">{box.trip.code}</div>
              <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>
                {box.code}
              </h2>
            </div>
            <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
          </div>

          <div className="d-flex align-items-center gap-2 mb-2 body-font flex-wrap" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}>
            <MapPin size={15} style={{ opacity: 0.65 }} />
            <span>{box.fromLocation.name}</span>
            <ArrowRight size={14} style={{ opacity: 0.5 }} />
            <span>{box.toLocation.name}</span>
          </div>

          <div className="d-flex align-items-center justify-content-between gap-3 pt-3 mt-3 flex-wrap" style={{ borderTop: "1px solid var(--airmail-pale)" }}>
            <span className="body-font d-flex align-items-center gap-2" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}>
              <Package size={15} />
              {box.itemCount} kiriman di dalam box
            </span>
            <span className="body-font d-flex align-items-center gap-2" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.78rem" }}>
              <CalendarDays size={15} />
              {formatDate(box.trip.completed_at)}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function DriverBoxHistoryPage() {
  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Box yang pernah Anda bawa</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>Riwayat Box Driver</h1>
            </div>
            <div className="postmark d-none d-md-flex" style={{ width: 78, height: 78, transform: "rotate(-5deg)" }}>
              <span className="postmark__label" style={{ fontSize: "0.62rem" }}>Driver Box</span>
            </div>
          </div>

          <div className="d-flex gap-3 mb-4 overflow-auto pb-1">
            <StatTile value="3" label="Total Box" />
            <StatTile value="20" label="Total Kiriman" />
            <StatTile value="3" label="Trip Selesai" />
          </div>

          <SoftCard className="mb-3">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Truck size={17} color="var(--airmail-ink)" />
              <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Daftar Box</h2>
            </div>
            <SearchBox />
          </SoftCard>

          <div className="d-flex flex-column gap-3">
            {DUMMY_BOX_HISTORY.map((box) => <BoxHistoryCard key={box.id} box={box} />)}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
