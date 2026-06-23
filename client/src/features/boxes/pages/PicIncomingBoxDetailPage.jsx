import { useParams } from "react-router-dom";
import { CheckCircle2, Clock3, Inbox, MapPin, Route, Truck, UserRound } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import BoxIllustration from "@/features/dashboard/components/BoxIllustration";
import StatTile from "@/features/dashboard/components/StatTile";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

const DUMMY_INCOMING_BOXES = [
  {
    id: "incoming-box-001",
    code: "BOX-20260623-GWJ-001",
    status: "arrived",
    fromLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    toLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    driverTrip: {
      code: "TRIP-20260623-002",
      driver: { name: "Andi Saputra", employee_id: "DRV-001" },
      departed_at: "2026-06-23T09:05:00.000Z",
      arrived_at: "2026-06-23T09:35:00.000Z",
    },
    shipments: [
      { id: "shp-001", code: "SHP-20260623-021", sender_name: "Siti Wijaya", recipient_name: "Budi Santoso", status: "at_location", sorting_status: "Belum Disortir", destinationLocation: { name: "PABRIK SENTUL" } },
      { id: "shp-002", code: "SHP-20260623-022", sender_name: "Finance GWJ", recipient_name: "Nadia", status: "at_location", sorting_status: "Siap Diserahkan", destinationLocation: { name: "PABRIK SENTUL" } },
      { id: "shp-003", code: "SHP-20260623-023", sender_name: "HRD Head Office", recipient_name: "Reza", status: "returning", sorting_status: "Return", destinationLocation: { name: "PABRIK SENTUL" } },
      { id: "shp-004", code: "SHP-20260623-024", sender_name: "PIC Grand Wijaya", recipient_name: "Gudang Sentul", status: "at_location", sorting_status: "Belum Disortir", destinationLocation: { name: "PABRIK SENTUL" } },
    ],
  },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>Detail</p>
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

function getShipmentMeta(status) {
  const map = {
    at_location: { label: "Di Lokasi", variant: "transit" },
    delivered: { label: "Diterima", variant: "done" },
    returning: { label: "Return", variant: "urgent" },
    completed: { label: "Selesai", variant: "done" },
  };
  return map[status] || map.at_location;
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-3">
      <div className="d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: "var(--airmail-pale)", color: "var(--airmail-ink)" }}>
        <Icon size={16} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem", wordBreak: "break-word" }}>{value || "-"}</div>
      </div>
    </div>
  );
}

function ShipmentSortingRow({ shipment }) {
  const meta = getShipmentMeta(shipment.status);
  const sortingVariant = shipment.sorting_status === "Belum Disortir" ? "pending" : shipment.sorting_status === "Return" ? "urgent" : "done";

  return (
    <div className="tracking-row d-flex align-items-start justify-content-between gap-3">
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{shipment.code}</div>
        <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>{shipment.sender_name} → {shipment.recipient_name}</div>
        <div className="body-font d-flex align-items-center gap-1" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
          <MapPin size={14} /> {shipment.destinationLocation.name}
        </div>
      </div>
      <div className="d-flex flex-column align-items-end gap-2">
        <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
        <span className={`status-stamp status-stamp--${sortingVariant}`}>{shipment.sorting_status}</span>
      </div>
    </div>
  );
}

export default function PicIncomingBoxDetailPage() {
  const { id } = useParams();
  const box = DUMMY_INCOMING_BOXES.find((item) => item.id === id) || DUMMY_INCOMING_BOXES[0];
  const pendingSort = box.shipments.filter((item) => item.sorting_status === "Belum Disortir").length;
  const returnItems = box.shipments.filter((item) => item.sorting_status === "Return").length;

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Bongkar box dan sorting kiriman</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>{box.code}</h1>
            </div>
            <span className="status-stamp status-stamp--transit align-self-start">Baru Sampai</span>
          </div>

          <div className="d-flex gap-3 mb-4 overflow-auto pb-1">
            <StatTile value={box.shipments.length} label="Isi Box" />
            <StatTile value={pendingSort} label="Belum Sorting" />
            <StatTile value={returnItems} label="Return" />
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <BoxIllustration boxCode={box.code} itemCount={box.shipments.length} status="carried" />
                </SoftCard>
                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Route size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Trip Kedatangan</h2>
                  </div>
                  <div className="row g-2">
                    <div className="col-12"><InfoRow icon={Truck} label="KODE TRIP" value={box.driverTrip.code} /></div>
                    <div className="col-12"><InfoRow icon={UserRound} label="DRIVER" value={`${box.driverTrip.driver.name} · ${box.driverTrip.driver.employee_id}`} /></div>
                    <div className="col-12"><InfoRow icon={MapPin} label="RUTE" value={`${box.fromLocation.name} → ${box.toLocation.name}`} /></div>
                    <div className="col-12"><InfoRow icon={Clock3} label="TIBA" value={formatDate(box.driverTrip.arrived_at)} /></div>
                  </div>
                </SoftCard>
              </div>
            </div>

            <div className="col-12 col-lg-8">
              <SoftCard>
                <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-3">
                  <div className="d-flex align-items-center gap-2">
                    <Inbox size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Shipment dalam Box</h2>
                  </div>
                  <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold" style={{ backgroundColor: "var(--airmail-mid)", color: "var(--airmail-white)", borderRadius: 6, border: "none", minHeight: 40, fontSize: "0.82rem" }}>
                    <CheckCircle2 size={15} /> Selesaikan Sorting
                  </button>
                </div>
                <div className="d-flex flex-column gap-2">
                  {box.shipments.map((shipment) => <ShipmentSortingRow key={shipment.id} shipment={shipment} />)}
                </div>
              </SoftCard>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
