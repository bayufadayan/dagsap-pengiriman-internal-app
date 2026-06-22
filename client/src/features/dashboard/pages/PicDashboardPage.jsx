import { AlertCircle, LayoutDashboard, Package, PackagePlus } from "lucide-react";

import BoxIllustration from "../components/BoxIllustration";
import DashboardShell from "../components/DashboardShell";
import StatTile from "../components/StatTile";
import StatusStamp from "../components/StatusStamp";
import "@/styles/airmail.css";

const DUMMY_BOXES = [
  { boxCode: "BOX-0231", itemCount: 6, status: "available" },
  { boxCode: "BOX-0232", itemCount: 3, status: "available" },
  { boxCode: "BOX-0228", itemCount: 8, status: "carried", subLabel: "Andi · 09:14" },
  { boxCode: "BOX-0225", itemCount: 5, status: "carried", subLabel: "Doni · 08:40" },
];

const DUMMY_ISSUES = [
  { code: "KMP-0091", text: "Barang rusak saat diterima", variant: "urgent" },
  { code: "RTR-0042", text: "Permintaan retur dokumen", variant: "pending" },
];

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Kiriman Masuk", icon: Package },
  { label: "Box", icon: Package },
];

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Kantor Cabang Bandung
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Senin, 22 Juni 2026
      </h1>
    </div>
  );
}

function IssuesPanel() {
  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-2">
        <AlertCircle size={16} color="var(--airmail-ink)" />
        <h2
          className="header-font fw-bold mb-0"
          style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
        >
          Komplain &amp; Retur
        </h2>
      </div>

      <div>
        {DUMMY_ISSUES.map((issue) => (
          <div
            key={issue.code}
            className="tracking-row d-flex align-items-center justify-content-between"
          >
            <div>
              <div className="tracking-code">{issue.code}</div>
              <div
                className="body-font"
                style={{ fontSize: "0.78rem", color: "var(--airmail-ink)", opacity: 0.65 }}
              >
                {issue.text}
              </div>
            </div>
            <StatusStamp
              label={issue.variant === "urgent" ? "Perlu Tindakan" : "Diproses"}
              variant={issue.variant}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PicDashboardPage() {
  return (
    <DashboardShell navItems={NAV_ITEMS} greeting={<Greeting />}>
      <div className="bg-white min-vh-100 min-vh-md-auto">
        {/* Mobile layout — tidak berubah */}
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="d-md-none px-3 mt-3 d-flex" style={{ gap: "0.6rem" }}>
          <StatTile value="9" label="Belum Dimasukkan" />
          <StatTile value="2" label="Menunggu Diambil" />
          <StatTile value="2" label="Sudah Dibawa" />
        </div>

        <div className="d-md-none px-3 mt-3">
          <button
            type="button"
            className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-medium"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: "4px",
              border: "none",
              padding: "0.7rem",
            }}
          >
            <PackagePlus size={18} />
            Masukkan Kiriman ke Box
          </button>
        </div>

        <div className="d-md-none px-3 mt-4">
          <h2
            className="header-font fw-bold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
          >
            Box di Lokasi Ini
          </h2>
          <div className="d-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
            {DUMMY_BOXES.map((box) => (
              <div
                key={box.boxCode}
                className="border"
                style={{ borderColor: "var(--airmail-pale)", borderRadius: "4px" }}
              >
                <BoxIllustration {...box} />
              </div>
            ))}
          </div>
        </div>

        <div className="d-md-none px-3 mt-4 pb-5">
          <IssuesPanel />
        </div>

        {/* Desktop layout */}
        <div className="d-none d-md-block">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <h1
              className="header-font fw-bold mb-0"
              style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
            >
              Dashboard PIC
            </h1>
            <button
              type="button"
              className="btn d-flex align-items-center justify-content-center gap-2 fw-medium"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: "4px",
                border: "none",
                padding: "0.6rem 1.1rem",
                fontSize: "0.88rem",
              }}
            >
              <PackagePlus size={16} />
              Masukkan Kiriman ke Box
            </button>
          </div>

          <div className="d-flex gap-3 mb-4">
            <StatTile value="9" label="Belum Dimasukkan" />
            <StatTile value="2" label="Menunggu Diambil" />
            <StatTile value="2" label="Sudah Dibawa" />
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <h2
                className="header-font fw-bold mb-2"
                style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
              >
                Box di Lokasi Ini
              </h2>
              <div
                className="d-grid"
                style={{ gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}
              >
                {DUMMY_BOXES.map((box) => (
                  <div
                    key={box.boxCode}
                    className="border"
                    style={{ borderColor: "var(--airmail-pale)", borderRadius: "4px" }}
                  >
                    <BoxIllustration {...box} />
                  </div>
                ))}
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="kpi-card" style={{ padding: "1.25rem" }}>
                <IssuesPanel />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
