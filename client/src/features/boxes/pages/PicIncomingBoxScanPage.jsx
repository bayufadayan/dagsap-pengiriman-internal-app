import { ArrowRight, CheckCircle2, Clock3, MapPin, QrCode, ScanLine, Truck } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

const DUMMY_EXPECTED_BOX = {
  code: "BOX-20260623-GWJ-001",
  tripCode: "TRIP-20260623-002",
  fromLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ" },
  toLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
  driver: { name: "Andi Saputra", employee_id: "DRV-001" },
  shipment_count: 7,
  estimated_arrival: "2026-06-23T09:40:00.000Z",
};

const DUMMY_CHECKS = [
  { label: "Kode box sesuai manifest trip", status: "ready" },
  { label: "Driver berada di lokasi tujuan", status: "ready" },
  { label: "Box siap dibongkar dan disorting", status: "pending" },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>Scan Kedatangan</p>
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

function ScannerPanel() {
  return (
    <SoftCard style={{ minHeight: "100%" }}>
      <div className="d-flex flex-column align-items-center text-center py-3 py-md-4">
        <div className="d-flex align-items-center justify-content-center mb-3" style={{ width: 112, height: 112, borderRadius: 16, backgroundColor: "var(--airmail-pale)", color: "var(--airmail-ink)", border: "1px dashed var(--airmail-mid)" }}>
          <QrCode size={58} strokeWidth={1.8} />
        </div>
        <h2 className="header-font fw-bold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>Scan Box Datang</h2>
        <p className="body-font mb-4" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem", maxWidth: 360 }}>Dipakai PIC tujuan untuk mencatat box sudah sampai dari driver sebelum proses bongkar.</p>

        <div className="w-100" style={{ maxWidth: 440 }}>
          <div className="d-flex align-items-center gap-2 mb-3" style={{ border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 46, padding: "0 0.8rem", backgroundColor: "#fff" }}>
            <ScanLine size={16} color="var(--airmail-ink)" style={{ opacity: 0.58 }} />
            <input type="text" placeholder="Tempel kode QR / kode box incoming" className="border-0 body-font flex-grow-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem", minWidth: 0, outline: "none", boxShadow: "none" }} />
          </div>

          <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold" style={{ backgroundColor: "var(--airmail-mid)", color: "var(--airmail-white)", borderRadius: 6, border: "none", minHeight: 44, fontSize: "0.84rem" }}>
            <CheckCircle2 size={16} /> Tandai Box Sampai
          </button>
        </div>
      </div>
    </SoftCard>
  );
}

function ChecklistPanel() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center gap-2 mb-3">
        <CheckCircle2 size={17} color="var(--airmail-ink)" />
        <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Checklist Kedatangan</h2>
      </div>
      {DUMMY_CHECKS.map((item) => (
        <div key={item.label} className="tracking-row d-flex align-items-center justify-content-between gap-3">
          <span className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}>{item.label}</span>
          <span className={`status-stamp status-stamp--${item.status === "ready" ? "done" : "pending"}`}>{item.status === "ready" ? "Siap" : "Cek"}</span>
        </div>
      ))}
    </SoftCard>
  );
}

export default function PicIncomingBoxScanPage() {
  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none"><Greeting /></div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>Konfirmasi box yang sudah sampai di lokasi</p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>Scan Incoming Box</h1>
            </div>
          </div>

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <div className="tracking-code mb-1">{DUMMY_EXPECTED_BOX.tripCode}</div>
                <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}>{DUMMY_EXPECTED_BOX.code}</h2>
                <div className="d-flex align-items-center gap-2 body-font flex-wrap" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                  <MapPin size={15} style={{ opacity: 0.65 }} />
                  <span>{DUMMY_EXPECTED_BOX.fromLocation.name}</span>
                  <ArrowRight size={14} style={{ opacity: 0.5 }} />
                  <span>{DUMMY_EXPECTED_BOX.toLocation.name}</span>
                </div>
              </div>
              <span className="status-stamp status-stamp--transit align-self-start align-self-md-center">Estimasi Tiba</span>
            </div>
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-7"><ScannerPanel /></div>
            <div className="col-12 col-lg-5">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Truck size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Manifest Ringkas</h2>
                  </div>
                  <div className="row g-2">
                    <div className="col-12"><InfoRow icon={Truck} label="DRIVER" value={`${DUMMY_EXPECTED_BOX.driver.name} · ${DUMMY_EXPECTED_BOX.driver.employee_id}`} /></div>
                    <div className="col-12"><InfoRow icon={Clock3} label="ESTIMASI" value={formatDate(DUMMY_EXPECTED_BOX.estimated_arrival)} /></div>
                    <div className="col-12"><InfoRow icon={QrCode} label="ISI BOX" value={`${DUMMY_EXPECTED_BOX.shipment_count} kiriman`} /></div>
                  </div>
                </SoftCard>
                <ChecklistPanel />
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
