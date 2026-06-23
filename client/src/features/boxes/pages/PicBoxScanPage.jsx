import { useParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, MapPin, PackagePlus, QrCode, ScanLine, Search } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

const DUMMY_BOX = {
  id: "box-open-sentul",
  code: "BOX-20260623-STL-001",
  status: "open",
  location: { name: "PABRIK SENTUL", code: "FAC-STL" },
  destinationSummary: "Grand Wijaya, Head Office",
  current_count: 6,
};

const DUMMY_READY_SHIPMENTS = [
  { code: "SHP-20260623-004", sender_name: "Budi Santoso", recipient_name: "Siti Wijaya", destinationLocation: { name: "GRAND WIJAYA" }, status: "at_origin" },
  { code: "SHP-20260623-005", sender_name: "Dewi", recipient_name: "Finance GWJ", destinationLocation: { name: "GRAND WIJAYA" }, status: "at_origin" },
  { code: "SHP-20260623-006", sender_name: "Reza", recipient_name: "HRD Head Office", destinationLocation: { name: "HEAD OFFICE" }, status: "pending" },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>PIC Scan</p>
      <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>Isi Box</h1>
    </div>
  );
}

function SoftCard({ children, className = "", style }) {
  return <div className={`kpi-card ${className}`} style={{ padding: "1.15rem", borderRadius: 8, border: "1px solid var(--airmail-pale)", boxShadow: "none", ...style }}>{children}</div>;
}

function ShipmentQueueRow({ shipment }) {
  return (
    <div className="tracking-row d-flex align-items-start justify-content-between gap-3">
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{shipment.code}</div>
        <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>{shipment.sender_name} → {shipment.recipient_name}</div>
        <div className="body-font d-flex align-items-center gap-1" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
          <MapPin size={14} /> {shipment.destinationLocation.name}
        </div>
      </div>
      <span className="status-stamp status-stamp--pending">Siap Scan</span>
    </div>
  );
}

function ScannerPanel() {
  return (
    <SoftCard style={{ minHeight: "100%" }}>
      <div className="d-flex flex-column align-items-center text-center py-3 py-md-4">
        <div className="d-flex align-items-center justify-content-center mb-3" style={{ width: 112, height: 112, borderRadius: 16, backgroundColor: "var(--airmail-pale)", color: "var(--airmail-ink)", border: "1px dashed var(--airmail-mid)" }}>
          <QrCode size={58} strokeWidth={1.8} />
        </div>
        <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>Scan QR Shipment</h2>
        <p className="body-font mb-4" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem", maxWidth: 360 }}>Halaman ini menyiapkan area untuk memasukkan pengiriman ke box aktif di lokasi PIC.</p>

        <div className="w-100" style={{ maxWidth: 440 }}>
          <div className="d-flex align-items-center gap-2 mb-3" style={{ border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 46, padding: "0 0.8rem", backgroundColor: "#fff" }}>
            <ScanLine size={16} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
            <input type="text" placeholder="Tempel kode QR / kode shipment" className="border-0 body-font flex-grow-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem", minWidth: 0, outline: "none", boxShadow: "none" }} />
          </div>

          <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold" style={{ backgroundColor: "var(--airmail-mid)", color: "var(--airmail-white)", borderRadius: 6, border: "none", minHeight: 44, fontSize: "0.84rem" }}>
            <PackagePlus size={16} /> Masukkan ke Box
          </button>
        </div>
      </div>
    </SoftCard>
  );
}

export default function PicBoxScanPage() {
  const { id } = useParams();
  const box = { ...DUMMY_BOX, id: id || DUMMY_BOX.id };

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Memasukkan pengiriman ke dalam box</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>Scan Shipment ke Box</h1>
            </div>
          </div>

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <div className="tracking-code mb-1">{box.location.code}</div>
                <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}>{box.code}</h2>
                <div className="d-flex align-items-center gap-2 body-font flex-wrap" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                  <MapPin size={15} style={{ opacity: 0.65 }} />
                  <span>{box.location.name}</span>
                  <ArrowRight size={14} style={{ opacity: 0.5 }} />
                  <span>{box.destinationSummary}</span>
                </div>
              </div>
              <span className="status-stamp status-stamp--pending align-self-start align-self-md-center">{box.current_count} Kiriman</span>
            </div>
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-7"><ScannerPanel /></div>
            <div className="col-12 col-lg-5">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <CheckCircle2 size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Antrian Siap Masuk Box</h2>
                  </div>
                  <div className="d-flex align-items-center gap-2 mb-3" style={{ border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 42, padding: "0 0.75rem", backgroundColor: "#fff" }}>
                    <Search size={15} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
                    <input type="text" placeholder="Cari shipment siap scan..." className="border-0 body-font flex-grow-1" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem", outline: "none", boxShadow: "none" }} />
                  </div>
                  {DUMMY_READY_SHIPMENTS.map((shipment) => <ShipmentQueueRow key={shipment.code} shipment={shipment} />)}
                </SoftCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
