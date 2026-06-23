import { ArrowRight, Clock3, Inbox, MapPin, PackageOpen, Search, Truck, UserRound } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import BoxIllustration from "@/features/dashboard/components/BoxIllustration";
import StatTile from "@/features/dashboard/components/StatTile";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

const DUMMY_INCOMING_BOXES = [
  {
    id: "incoming-box-001",
    code: "BOX-20260623-GWJ-001",
    status: "arrived",
    itemCount: 7,
    fromLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    toLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    driverTrip: { code: "TRIP-20260623-002", driver: { name: "Andi Saputra" }, arrived_at: "2026-06-23T09:35:00.000Z" },
    pendingSort: 4,
  },
  {
    id: "incoming-box-002",
    code: "BOX-20260623-HO-001",
    status: "unloading",
    itemCount: 5,
    fromLocation: { name: "HEAD OFFICE", code: "OFC-HO" },
    toLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    driverTrip: { code: "TRIP-20260623-003", driver: { name: "Doni Pratama" }, arrived_at: "2026-06-23T10:12:00.000Z" },
    pendingSort: 2,
  },
  {
    id: "incoming-box-003",
    code: "BOX-20260622-GWJ-003",
    status: "sorted",
    itemCount: 9,
    fromLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    toLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    driverTrip: { code: "TRIP-20260622-004", driver: { name: "Rama Putra" }, arrived_at: "2026-06-22T16:20:00.000Z" },
    pendingSort: 0,
  },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>PIC Lokasi</p>
      <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>Box Masuk</h1>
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
    arrived: { label: "Baru Sampai", variant: "transit" },
    unloading: { label: "Bongkar", variant: "pending" },
    sorted: { label: "Sudah Sorting", variant: "done" },
  };
  return map[status] || map.arrived;
}

function SearchBox() {
  return (
    <div className="d-flex align-items-center gap-2" style={{ border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 44, padding: "0 0.75rem", backgroundColor: "#fff" }}>
      <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
      <input type="text" placeholder="Cari box masuk, driver, atau lokasi asal..." className="border-0 body-font flex-grow-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem", minWidth: 0, outline: "none", boxShadow: "none" }} />
    </div>
  );
}

function IncomingBoxCard({ box }) {
  const meta = getStatusMeta(box.status);
  return (
    <button type="button" className="tracking-row w-100 text-start border-0" style={{ backgroundColor: "#fff", borderRadius: 8, padding: "1rem" }}>
      <div className="row g-3 align-items-center">
        <div className="col-12 col-sm-4 col-lg-3">
          <div className="border" style={{ borderColor: "var(--airmail-pale)", borderRadius: 4 }}>
            <BoxIllustration boxCode={box.code} itemCount={box.itemCount} status="carried" />
          </div>
        </div>
        <div className="col-12 col-sm-8 col-lg-9">
          <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap mb-2">
            <div>
              <div className="tracking-code mb-1">{box.driverTrip.code}</div>
              <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}>{box.code}</h2>
            </div>
            <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
          </div>

          <div className="d-flex align-items-center gap-2 mb-2 body-font flex-wrap" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}>
            <MapPin size={15} style={{ opacity: 0.65 }} />
            <span>{box.fromLocation.name}</span>
            <ArrowRight size={14} style={{ opacity: 0.5 }} />
            <span>{box.toLocation.name}</span>
          </div>

          <div className="d-flex flex-wrap gap-2 mt-3">
            <span className="body-font d-inline-flex align-items-center gap-1 fw-semibold" style={{ color: "var(--airmail-ink)", backgroundColor: "var(--airmail-pale)", borderRadius: 999, padding: "0.3rem 0.62rem", fontSize: "0.74rem" }}>
              <Truck size={14} /> {box.driverTrip.driver.name}
            </span>
            <span className="body-font d-inline-flex align-items-center gap-1 fw-semibold" style={{ color: "var(--airmail-ink)", backgroundColor: "var(--airmail-pale)", borderRadius: 999, padding: "0.3rem 0.62rem", fontSize: "0.74rem" }}>
              <Clock3 size={14} /> Tiba {formatDate(box.driverTrip.arrived_at)}
            </span>
            <span className="body-font d-inline-flex align-items-center gap-1 fw-semibold" style={{ color: box.pendingSort > 0 ? "#c8482a" : "#3d6b4f", backgroundColor: "var(--airmail-pale)", borderRadius: 999, padding: "0.3rem 0.62rem", fontSize: "0.74rem" }}>
              <PackageOpen size={14} /> {box.pendingSort} perlu sorting
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function PicIncomingBoxPage() {
  const needUnload = DUMMY_INCOMING_BOXES.filter((box) => box.status !== "sorted").length;
  const pendingSort = DUMMY_INCOMING_BOXES.reduce((total, box) => total + box.pendingSort, 0);

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Box dari lokasi lain yang sudah sampai</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>Incoming Box</h1>
            </div>
            <button type="button" className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold" style={{ backgroundColor: "var(--airmail-mid)", color: "var(--airmail-white)", borderRadius: 6, border: "none", padding: "0.7rem 1.15rem", fontSize: "0.86rem" }}>
              <Inbox size={16} /> Scan Box Masuk
            </button>
          </div>

          <div className="d-flex gap-3 mb-4 overflow-auto pb-1">
            <StatTile value={DUMMY_INCOMING_BOXES.length} label="Box Masuk" />
            <StatTile value={needUnload} label="Perlu Bongkar" />
            <StatTile value={pendingSort} label="Perlu Sorting" />
          </div>

          <SoftCard className="mb-3">
            <div className="d-flex align-items-center gap-2 mb-3">
              <UserRound size={17} color="var(--airmail-ink)" />
              <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Daftar Kedatangan Box</h2>
            </div>
            <SearchBox />
          </SoftCard>

          <div className="d-flex flex-column gap-3">
            {DUMMY_INCOMING_BOXES.map((box) => <IncomingBoxCard key={box.id} box={box} />)}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
