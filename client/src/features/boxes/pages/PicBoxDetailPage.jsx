import { useParams } from "react-router-dom";
import { ArrowRight, CalendarDays, FileText, Lock, MapPin, Package, PackagePlus, QrCode, Truck, UserRound } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import BoxIllustration from "@/features/dashboard/components/BoxIllustration";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

const DUMMY_BOXES = [
  {
    id: "box-open-sentul",
    code: "BOX-20260623-STL-001",
    status: "open",
    box_date: "2026-06-23",
    notes: "Box aktif untuk kiriman keluar dari Pabrik Sentul.",
    img_qrcode_url: "http://localhost:3000/uploads/qrcode-BOX-20260623-STL-001.png",
    location: { name: "PABRIK SENTUL", code: "FAC-STL", address: "Sentul, Bogor" },
    driverTrip: null,
    shipments: [
      { id: "shp-001", code: "SHP-20260623-001", sender_name: "Budi Santoso", recipient_name: "Siti Wijaya", status: "boxed", destinationLocation: { name: "GRAND WIJAYA" } },
      { id: "shp-002", code: "SHP-20260623-002", sender_name: "Nadia", recipient_name: "Finance GWJ", status: "boxed", destinationLocation: { name: "GRAND WIJAYA" } },
      { id: "shp-003", code: "SHP-20260623-003", sender_name: "Reza", recipient_name: "HRD Head Office", status: "at_origin", destinationLocation: { name: "HEAD OFFICE" } },
    ],
  },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>Detail</p>
      <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>Box PIC</h1>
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
    open: { label: "Open", variant: "pending" },
    locked: { label: "Terkunci", variant: "pending" },
    picked_up: { label: "Dibawa", variant: "transit" },
    completed: { label: "Selesai", variant: "done" },
    boxed: { label: "Dalam Box", variant: "transit" },
    at_origin: { label: "Di Origin", variant: "pending" },
  };
  return map[status] || map.open;
}

function ShipmentRow({ shipment }) {
  const meta = getStatusMeta(shipment.status);
  return (
    <div className="tracking-row d-flex align-items-start justify-content-between gap-3">
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{shipment.code}</div>
        <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>{shipment.sender_name} → {shipment.recipient_name}</div>
        <div className="body-font d-flex align-items-center gap-1" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
          <MapPin size={14} /> Tujuan: {shipment.destinationLocation.name}
        </div>
      </div>
      <span className={`status-stamp status-stamp--${meta.variant}`}>{meta.label}</span>
    </div>
  );
}

export default function PicBoxDetailPage() {
  const { id } = useParams();
  const box = DUMMY_BOXES.find((item) => item.id === id) || DUMMY_BOXES[0];
  const meta = getStatusMeta(box.status);

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Lihat shipment di dalam box</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>{box.code}</h1>
            </div>
            <span className={`status-stamp status-stamp--${meta.variant} align-self-start`}>{meta.label}</span>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <BoxIllustration boxCode={box.code} itemCount={box.shipments.length} status={box.status === "open" ? "available" : "carried"} />
                  <div className="d-flex flex-column gap-2 mt-3">
                    <InfoRow icon={MapPin} label="LOKASI BOX" value={`${box.location.name} · ${box.location.code}`} />
                    <InfoRow icon={CalendarDays} label="TANGGAL BOX" value={formatDate(box.box_date)} />
                    <InfoRow icon={FileText} label="CATATAN" value={box.notes} />
                  </div>
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <QrCode size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>QR Box</h2>
                  </div>
                  <div className="d-flex align-items-center justify-content-center" style={{ minHeight: 150, border: "1px dashed var(--airmail-mid)", borderRadius: 8, backgroundColor: "var(--airmail-pale)", color: "var(--airmail-ink)" }}>
                    <QrCode size={70} strokeWidth={1.8} />
                  </div>
                </SoftCard>
              </div>
            </div>

            <div className="col-12 col-lg-8">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-3">
                    <div className="d-flex align-items-center gap-2">
                      <Lock size={17} color="var(--airmail-ink)" />
                      <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Aksi Box</h2>
                    </div>
                    <div className="d-flex gap-2 flex-wrap">
                      <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold" style={{ backgroundColor: "var(--airmail-mid)", color: "var(--airmail-white)", borderRadius: 6, border: "none", minHeight: 40, fontSize: "0.82rem" }}>
                        <PackagePlus size={15} /> Scan Kiriman
                      </button>
                      <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold" style={{ color: "var(--airmail-ink)", border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 40, fontSize: "0.82rem" }}>
                        <Lock size={15} /> Kunci Box
                      </button>
                    </div>
                  </div>
                  <div className="row g-2">
                    <div className="col-12 col-md-6"><InfoRow icon={Package} label="TOTAL SHIPMENT" value={`${box.shipments.length} kiriman`} /></div>
                    <div className="col-12 col-md-6"><InfoRow icon={UserRound} label="DRIVER" value={box.driverTrip?.driver?.name || "Belum diambil driver"} /></div>
                    <div className="col-12"><InfoRow icon={ArrowRight} label="TUJUAN DOMINAN" value="Grand Wijaya dan Head Office" /></div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Truck size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Daftar Shipment</h2>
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
