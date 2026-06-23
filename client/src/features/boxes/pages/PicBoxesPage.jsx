import { ArrowRight, CalendarDays, Lock, MapPin, Package, PackagePlus, Search, Truck } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import BoxIllustration from "@/features/dashboard/components/BoxIllustration";
import StatTile from "@/features/dashboard/components/StatTile";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

const DUMMY_BOXES = [
  {
    id: "box-open-sentul",
    code: "BOX-20260623-STL-001",
    status: "open",
    itemCount: 6,
    box_date: "2026-06-23",
    location: { name: "PABRIK SENTUL", code: "FAC-STL" },
    destinationSummary: "Grand Wijaya, Head Office",
    locked_at: null,
    driverTrip: null,
  },
  {
    id: "box-locked-sentul",
    code: "BOX-20260623-STL-002",
    status: "locked",
    itemCount: 4,
    box_date: "2026-06-23",
    location: { name: "PABRIK SENTUL", code: "FAC-STL" },
    destinationSummary: "Grand Wijaya",
    locked_at: "2026-06-23T09:15:00.000Z",
    driverTrip: null,
  },
  {
    id: "box-picked-up-sentul",
    code: "BOX-20260622-STL-001",
    status: "picked_up",
    itemCount: 8,
    box_date: "2026-06-22",
    location: { name: "PABRIK SENTUL", code: "FAC-STL" },
    destinationSummary: "Grand Wijaya",
    locked_at: "2026-06-22T15:20:00.000Z",
    driverTrip: { code: "TRIP-20260622-003", driver: { name: "Andi Saputra" }, toLocation: { name: "GRAND WIJAYA" } },
  },
  {
    id: "box-completed-sentul",
    code: "BOX-20260621-STL-001",
    status: "completed",
    itemCount: 10,
    box_date: "2026-06-21",
    location: { name: "PABRIK SENTUL", code: "FAC-STL" },
    destinationSummary: "Grand Wijaya",
    locked_at: "2026-06-21T13:12:00.000Z",
    driverTrip: { code: "TRIP-20260621-002", driver: { name: "Doni Pratama" }, toLocation: { name: "GRAND WIJAYA" } },
  },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>PIC Lokasi</p>
      <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>Box Lokasi</h1>
    </div>
  );
}

function SoftCard({ children, className = "", style }) {
  return <div className={`kpi-card ${className}`} style={{ padding: "1.15rem", borderRadius: 8, border: "1px solid var(--airmail-pale)", boxShadow: "none", ...style }}>{children}</div>;
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function getStatusMeta(status) {
  const map = {
    open: { label: "Open", variant: "pending" },
    locked: { label: "Terkunci", variant: "pending" },
    picked_up: { label: "Dibawa Driver", variant: "transit" },
    completed: { label: "Selesai", variant: "done" },
    cancelled: { label: "Batal", variant: "urgent" },
  };
  return map[status] || map.open;
}

function SearchBox() {
  return (
    <div className="d-flex align-items-center gap-2" style={{ border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 44, padding: "0 0.75rem", backgroundColor: "#fff" }}>
      <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
      <input type="text" placeholder="Cari kode box, status, atau tujuan..." className="border-0 body-font flex-grow-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem", minWidth: 0, outline: "none", boxShadow: "none" }} />
    </div>
  );
}

function BoxCard({ box }) {
  const meta = getStatusMeta(box.status);
  const isCarried = box.status === "picked_up" || box.status === "completed";

  return (
    <button type="button" className="tracking-row w-100 text-start border-0" style={{ backgroundColor: "#fff", borderRadius: 8, padding: "1rem" }}>
      <div className="d-flex align-items-start gap-3">
        <div className="d-none d-sm-block flex-shrink-0 border" style={{ width: 136, borderColor: "var(--airmail-pale)", borderRadius: 4 }}>
          <BoxIllustration boxCode={box.code} itemCount={box.itemCount} status={isCarried ? "carried" : "available"} />
        </div>

        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap mb-2">
            <div>
              <div className="tracking-code mb-1">{box.location.code}</div>
              <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>{box.code}</h2>
            </div>
            <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
          </div>

          <div className="d-flex align-items-center gap-2 mb-2 body-font flex-wrap" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}>
            <MapPin size={15} style={{ opacity: 0.65 }} />
            <span>{box.location.name}</span>
            <ArrowRight size={14} style={{ opacity: 0.5 }} />
            <span>{box.destinationSummary}</span>
          </div>

          <div className="d-flex flex-wrap gap-2 mt-3">
            <span className="body-font d-inline-flex align-items-center gap-1 fw-semibold" style={{ color: "var(--airmail-ink)", backgroundColor: "var(--airmail-pale)", borderRadius: 999, padding: "0.3rem 0.62rem", fontSize: "0.74rem" }}>
              <Package size={14} /> {box.itemCount} kiriman
            </span>
            <span className="body-font d-inline-flex align-items-center gap-1 fw-semibold" style={{ color: "var(--airmail-ink)", backgroundColor: "var(--airmail-pale)", borderRadius: 999, padding: "0.3rem 0.62rem", fontSize: "0.74rem" }}>
              <CalendarDays size={14} /> {formatDate(box.box_date)}
            </span>
            {box.driverTrip && (
              <span className="body-font d-inline-flex align-items-center gap-1 fw-semibold" style={{ color: "var(--airmail-ink)", backgroundColor: "var(--airmail-pale)", borderRadius: 999, padding: "0.3rem 0.62rem", fontSize: "0.74rem" }}>
                <Truck size={14} /> {box.driverTrip.driver.name}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

export default function PicBoxesPage() {
  const totalOpen = DUMMY_BOXES.filter((item) => item.status === "open").length;
  const totalLocked = DUMMY_BOXES.filter((item) => item.status === "locked").length;
  const totalPickedUp = DUMMY_BOXES.filter((item) => item.status === "picked_up").length;

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Box origin di lokasi PIC</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>Box Lokasi Saya</h1>
            </div>
            <button type="button" className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold" style={{ backgroundColor: "var(--airmail-mid)", color: "var(--airmail-white)", borderRadius: 6, border: "none", padding: "0.7rem 1.15rem", fontSize: "0.86rem" }}>
              <PackagePlus size={16} /> Box Hari Ini
            </button>
          </div>

          <div className="d-flex gap-3 mb-4 overflow-auto pb-1">
            <StatTile value={totalOpen} label="Open" />
            <StatTile value={totalLocked} label="Terkunci" />
            <StatTile value={totalPickedUp} label="Dibawa" />
          </div>

          <SoftCard className="mb-3">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Lock size={17} color="var(--airmail-ink)" />
              <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Daftar Box dan Status</h2>
            </div>
            <SearchBox />
          </SoftCard>

          <div className="d-flex flex-column gap-3">
            {DUMMY_BOXES.map((box) => <BoxCard key={box.id} box={box} />)}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
