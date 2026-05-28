import { Home, History, Plus, Bell, Search } from "lucide-react";

export default function DashboardUserPage() {
  return (
    <div className="d-flex flex-column vh-100 bg-light">
      {/* HEADER */}
      <header className="bg-white border-bottom py-3 px-3 d-flex justify-content-between align-items-center shadow-sm">
        <div className="d-flex align-items-center gap-3">
          <div className="rounded-circle bg-secondary-subtle" style={{ width: 44, height: 44 }} />
          <div>
            <div className="fw-semibold">Bayu Fadayan</div>
            <div className="text-muted small">User</div>
          </div>
        </div>

        <button
          className="btn btn-light position-relative rounded-circle d-inline-flex align-items-center justify-content-center"
          style={{ width: 40, height: 40 }}
          aria-label="notifikasi"
        >
          <Bell size={18} />
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
            style={{ fontSize: 10 }}
          >
            4
          </span>
        </button>
      </header>

      {/* KONTEN (Bisa di-scroll) */}
      <main className="flex-grow-1 overflow-auto p-3">
        <div className="mb-3">
          <div className="d-flex gap-2">
            <div className="input-group">
              <span className="input-group-text bg-white border-0">
                <Search size={16} />
              </span>
              <input
                type="search"
                className="form-control rounded-start-pill"
                placeholder="Cari pengiriman"
              />
              <button className="btn btn-primary rounded-end-pill">Cari</button>
            </div>
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2">
              Filter
            </button>
          </div>
        </div>

        {/* Quick cards */}
        <div className="d-flex gap-3 mb-3">
          <div
            className="flex-fill rounded-3 p-3 text-white"
            style={{ height: 88, background: "linear-gradient(90deg,#4f46e5,#06b6d4)" }}
          >
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="small">Total Kiriman</div>
                <div className="fs-4 fw-bold">128</div>
              </div>
              <div className="text-end">
                <div className="small">Hari ini</div>
                <div className="fw-semibold">+8</div>
              </div>
            </div>
          </div>

          <div
            className="flex-fill rounded-3 p-3 text-white"
            style={{ height: 88, background: "linear-gradient(90deg,#0ea5a4,#10b981)" }}
          >
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="small">Sedang Berlangsung</div>
                <div className="fs-4 fw-bold">34</div>
              </div>
              <div className="text-end">
                <div className="small">Tepat Waktu</div>
                <div className="fw-semibold">89%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Ongoing shipments */}
        <h6 className="fw-semibold mb-2">Pengiriman yang sedang berlangsung</h6>
        <div className="rounded-3 mb-3 p-3 bg-white shadow-sm">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <div className="fw-semibold">#SHP-2026-0008</div>
              <div className="text-muted small">Pengiriman: Jakarta Selatan → Bandung</div>
            </div>
            <div className="text-end">
              <div className="badge bg-primary">In Transit</div>
              <div className="small text-muted">ETA: 28 Mei, 14:00</div>
            </div>
          </div>

          <div className="progress" style={{ height: 8 }}>
            <div
              className="progress-bar bg-primary"
              role="progressbar"
              style={{ width: "60%" }}
              aria-valuenow={60}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          <div className="d-flex justify-content-between mt-2 small text-muted">
            <div>Kurir: Bayu F.</div>
            <div>Berat: 12.5 kg</div>
          </div>
        </div>

        {/* Latest shipments */}
        <h6 className="fw-semibold mb-2">Pengiriman Terbaru</h6>
        <div className="d-flex flex-column gap-3 mb-5">
          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded-3 shadow-sm">
            <div>
              <div className="fw-semibold">#SHP-2026-0005</div>
              <div className="text-muted small">Jakarta Barat → Medan</div>
            </div>
            <div className="text-end">
              <div className="badge bg-success">Delivered</div>
              <div className="small text-muted">07:58</div>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded-3 shadow-sm">
            <div>
              <div className="fw-semibold">#SHP-2026-0002</div>
              <div className="text-muted small">Jakarta Pusat → Surabaya</div>
            </div>
            <div className="text-end">
              <div className="badge bg-warning text-dark">In Transit</div>
              <div className="small text-muted">10:12</div>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded-3 shadow-sm">
            <div>
              <div className="fw-semibold">#SHP-2026-0004</div>
              <div className="text-muted small">Tangerang → Yogyakarta</div>
            </div>
            <div className="text-end">
              <div className="badge bg-danger">Delayed</div>
              <div className="small text-muted">11:05</div>
            </div>
          </div>
        </div>
      </main>

      {/* BOTTOM NAVIGATION */}
      <nav
        className="bg-white border-top d-flex justify-content-around align-items-center py-2 px-2 position-relative"
        style={{ zIndex: 20 }}
      >
        <div className="d-flex flex-column align-items-center text-primary gap-1">
          <Home size={22} />
          <span style={{ fontSize: 10 }} className="fw-semibold">
            Home
          </span>
        </div>

        <div style={{ width: 72 }} />

        <div className="d-flex flex-column align-items-center text-muted gap-1">
          <History size={22} />
          <span style={{ fontSize: 10 }} className="fw-semibold">
            Riwayat
          </span>
        </div>

        {/* Floating action button centered above nav */}
        <button
          type="button"
          className="btn btn-primary rounded-circle d-flex align-items-center justify-content-center position-absolute"
          style={{ width: 64, height: 64, left: "50%", transform: "translateX(-50%)", top: -32 }}
        >
          <Plus size={28} />
        </button>
      </nav>
    </div>
  );
}
