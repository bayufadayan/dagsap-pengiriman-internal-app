import { useParams } from "react-router-dom";
import { ArrowRight, CalendarDays, FileText, MapPin, Package, Route, Truck, UserRound } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import BoxIllustration from "@/features/dashboard/components/BoxIllustration";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";

const DUMMY_BOXES = [
  {
    id: "37261c88-14da-4fc1-ba50-f4e79468104f",
    code: "BOX-20260617-STL-001",
    status: "completed",
    box_date: "2026-06-17",
    notes: "Box dokumen dan paket internal untuk Grand Wijaya.",
    location: { name: "PABRIK SENTUL", code: "FAC-STL", address: "Sentul, Bogor" },
    driverTrip: {
      code: "TRIP-20260617-001",
      status: "completed",
      departed_at: "2026-06-17T15:31:30.000Z",
      arrived_at: "2026-06-17T15:33:51.000Z",
      completed_at: "2026-06-17T15:40:00.000Z",
      driver: { name: "Andi Saputra", employee_id: "DRV-001" },
      fromLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
      toLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
    },
    shipments: [
      { id: "shp-001", code: "SHP-20260617-001", sender_name: "Budi Santoso", recipient_name: "Siti Wijaya", status: "delivered", destinationLocation: { name: "GRAND WIJAYA" } },
      { id: "shp-002", code: "SHP-20260617-002", sender_name: "Reza", recipient_name: "PIC Grand Wijaya", status: "confirmed", destinationLocation: { name: "GRAND WIJAYA" } },
      { id: "shp-003", code: "SHP-20260617-003", sender_name: "Nadia", recipient_name: "Finance GWJ", status: "completed", destinationLocation: { name: "GRAND WIJAYA" } },
    ],
  },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>Detail</p>
      <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>Isi Box</h1>
    </div>
  );
}

function SoftCard({ children, className = "", style }) {
  return <div className={`kpi-card ${className}`} style={{ padding: "1.15rem", borderRadius: 8, border: "1px solid var(--airmail-pale)", boxShadow: "none", ...style }}>{children}</div>;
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

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function getStatusMeta(status) {
  const map = {
    delivered: { label: "Terkirim", variant: "done" },
    confirmed: { label: "Dikonfirmasi", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    in_transit: { label: "Transit", variant: "transit" },
    pending: { label: "Pending", variant: "pending" },
  };
  return map[status] || map.pending;
}

function ShipmentRow({ shipment }) {
  const meta = getStatusMeta(shipment.status);
  return (
    <div className="tracking-row d-flex align-items-start justify-content-between gap-3">
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{shipment.code}</div>
        <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>{shipment.sender_name} → {shipment.recipient_name}</div>
        <div className="body-font d-flex align-items-center gap-1" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
          <MapPin size={14} /> {shipment.destinationLocation.name}
        </div>
      </div>
      <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
    </div>
  );
}

export default function DriverBoxDetailPage() {
  const { id } = useParams();
  const box = DUMMY_BOXES.find((item) => item.id === id) || DUMMY_BOXES[0];

  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Detail box yang pernah dibawa</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>{box.code}</h1>
            </div>
            <span className="status-stamp status-stamp--done align-self-start">Selesai</span>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <SoftCard>
                <BoxIllustration boxCode={box.code} itemCount={box.shipments.length} status="carried" />
                <div className="d-flex flex-column gap-2 mt-3">
                  <InfoRow icon={Package} label="STATUS BOX" value="Completed" />
                  <InfoRow icon={CalendarDays} label="TANGGAL BOX" value={formatDate(box.box_date)} />
                  <InfoRow icon={FileText} label="CATATAN" value={box.notes} />
                </div>
              </SoftCard>
            </div>

            <div className="col-12 col-lg-8">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Route size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Informasi Trip</h2>
                  </div>
                  <div className="row g-2">
                    <div className="col-12 col-md-6"><InfoRow icon={Truck} label="KODE TRIP" value={box.driverTrip.code} /></div>
                    <div className="col-12 col-md-6"><InfoRow icon={UserRound} label="DRIVER" value={`${box.driverTrip.driver.name} · ${box.driverTrip.driver.employee_id}`} /></div>
                    <div className="col-12"><InfoRow icon={MapPin} label="RUTE" value={`${box.driverTrip.fromLocation.name} → ${box.driverTrip.toLocation.name}`} /></div>
                    <div className="col-12 col-md-6"><InfoRow icon={ArrowRight} label="BERANGKAT" value={formatDate(box.driverTrip.departed_at)} /></div>
                    <div className="col-12 col-md-6"><InfoRow icon={CalendarDays} label="SELESAI" value={formatDate(box.driverTrip.completed_at)} /></div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Package size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Isi Box</h2>
                  </div>
                  <div className="d-flex flex-column gap-2">
                    {box.shipments.map((shipment) => <ShipmentRow key={shipment.id} shipment={shipment} />)}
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
