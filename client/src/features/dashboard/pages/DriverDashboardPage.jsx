import { LayoutDashboard, Package, ScanLine } from "lucide-react";

import BoxIllustration from "../components/BoxIllustration";
import DashboardShell from "../components/DashboardShell";
import "@/styles/airmail.css";

const DUMMY_CARRIED_BOX = {
  boxCode: "BOX-0228",
  itemCount: 8,
  destinations: ["Kantor Pusat Jakarta", "Kantor Cabang Bekasi"],
};

const DUMMY_AVAILABLE_BOXES = [
  { boxCode: "BOX-0231", itemCount: 6, status: "available" },
  { boxCode: "BOX-0232", itemCount: 3, status: "available" },
];

const DUMMY_HISTORY = [
  { boxCode: "BOX-0219", itemCount: 5, time: "07:50" },
  { boxCode: "BOX-0215", itemCount: 7, time: "07:10" },
];

const IS_CARRYING_BOX = true; // contoh state — ganti sesuai data asli nanti

const NAV_ITEMS = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Riwayat", icon: Package },
];

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Halo,
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Andi Saputra
      </h1>
    </div>
  );
}

function ScanButton({ size = "default" }) {
  const isLarge = size === "large";
  return (
    <button
      type="button"
      className="btn d-flex flex-column align-items-center justify-content-center w-100 fw-bold"
      style={{
        backgroundColor: "var(--airmail-mid)",
        color: "var(--airmail-white)",
        borderRadius: "8px",
        border: "none",
        padding: isLarge ? "2.5rem 1rem" : "1.75rem 1rem",
        fontSize: isLarge ? "1.25rem" : "1.1rem",
      }}
    >
      <ScanLine size={isLarge ? 52 : 40} strokeWidth={1.75} className="mb-2" />
      Scan Box
    </button>
  );
}

function HistoryList() {
  return (
    <div>
      <h2
        className="header-font fw-bold mb-2"
        style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
      >
        Riwayat Hari Ini
      </h2>
      <div>
        {DUMMY_HISTORY.map((item) => (
          <div
            key={item.boxCode}
            className="tracking-row d-flex align-items-center justify-content-between"
          >
            <div>
              <div className="tracking-code">{item.boxCode}</div>
              <div
                className="body-font"
                style={{ fontSize: "0.78rem", color: "var(--airmail-ink)", opacity: 0.65 }}
              >
                {item.itemCount} kiriman · {item.time}
              </div>
            </div>
            <span className="status-stamp status-stamp--done">Diterima</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DriverDashboardPage() {
  return (
    <DashboardShell navItems={NAV_ITEMS} greeting={<Greeting />}>
      <div className="bg-white min-vh-100 min-vh-md-auto">
        {/* Mobile layout — tidak berubah */}
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-flex align-items-center justify-content-between d-md-none">
          <Greeting />
          <div
            className="postmark"
            style={{ width: "84px", height: "84px", transform: "rotate(-5deg)" }}
          >
            <span className="postmark__label">
              {IS_CARRYING_BOX ? "Sedang Membawa Box" : "Belum Membawa Box"}
            </span>
          </div>
        </div>

        <div className="d-md-none px-3 mt-4">
          <ScanButton />
        </div>

        {IS_CARRYING_BOX && (
          <div className="d-md-none px-3 mt-4">
            <h2
              className="header-font fw-bold mb-2"
              style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
            >
              Box yang Anda Bawa
            </h2>
            <div
              className="border"
              style={{ borderColor: "var(--airmail-pale)", borderRadius: "4px" }}
            >
              <BoxIllustration
                boxCode={DUMMY_CARRIED_BOX.boxCode}
                itemCount={DUMMY_CARRIED_BOX.itemCount}
                status="carried"
              />
              <div className="px-3 pb-3">
                <p
                  className="body-font mb-1 fw-medium"
                  style={{ fontSize: "0.8rem", color: "var(--airmail-ink)" }}
                >
                  Tujuan:
                </p>
                {DUMMY_CARRIED_BOX.destinations.map((dest) => (
                  <p
                    key={dest}
                    className="body-font mb-0"
                    style={{ fontSize: "0.8rem", color: "var(--airmail-ink)", opacity: 0.7 }}
                  >
                    · {dest}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {!IS_CARRYING_BOX && (
          <div className="d-md-none px-3 mt-4">
            <h2
              className="header-font fw-bold mb-2"
              style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
            >
              Box Tersedia di Lokasi Ini
            </h2>
            <div className="d-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
              {DUMMY_AVAILABLE_BOXES.map((box) => (
                <div
                  key={box.boxCode}
                  className="border"
                  style={{ borderColor: "var(--airmail-pale)", borderRadius: "4px" }}
                >
                  <BoxIllustration {...box} onClick={() => {}} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="d-md-none px-3 mt-4 pb-5">
          <HistoryList />
        </div>

        {/* Desktop layout — scan tetap dominan, ditemani info box di samping */}
        <div className="d-none d-md-block">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <h1
              className="header-font fw-bold mb-0"
              style={{ color: "var(--airmail-ink)", fontSize: "1.4rem" }}
            >
              Dashboard Driver
            </h1>
            <div
              className="postmark"
              style={{ width: "76px", height: "76px", transform: "rotate(-5deg)" }}
            >
              <span className="postmark__label" style={{ fontSize: "0.62rem" }}>
                {IS_CARRYING_BOX ? "Sedang Membawa Box" : "Belum Membawa Box"}
              </span>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-5">
              <ScanButton size="large" />
            </div>

            <div className="col-12 col-lg-7">
              {IS_CARRYING_BOX ? (
                <div
                  className="border h-100"
                  style={{ borderColor: "var(--airmail-pale)", borderRadius: "4px" }}
                >
                  <BoxIllustration
                    boxCode={DUMMY_CARRIED_BOX.boxCode}
                    itemCount={DUMMY_CARRIED_BOX.itemCount}
                    status="carried"
                  />
                  <div className="px-3 pb-3">
                    <p
                      className="body-font mb-1 fw-medium"
                      style={{ fontSize: "0.8rem", color: "var(--airmail-ink)" }}
                    >
                      Tujuan:
                    </p>
                    {DUMMY_CARRIED_BOX.destinations.map((dest) => (
                      <p
                        key={dest}
                        className="body-font mb-0"
                        style={{ fontSize: "0.8rem", color: "var(--airmail-ink)", opacity: 0.7 }}
                      >
                        · {dest}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <h2
                    className="header-font fw-bold mb-2"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Box Tersedia di Lokasi Ini
                  </h2>
                  <div className="d-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
                    {DUMMY_AVAILABLE_BOXES.map((box) => (
                      <div
                        key={box.boxCode}
                        className="border"
                        style={{ borderColor: "var(--airmail-pale)", borderRadius: "4px" }}
                      >
                        <BoxIllustration {...box} onClick={() => {}} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4">
            <HistoryList />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
