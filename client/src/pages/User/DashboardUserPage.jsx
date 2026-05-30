import { Home, History, Plus, Bell, Search } from "lucide-react";

export default function DashboardUserPage() {
  return (
    <div className="d-flex flex-column vh-100 bg-light">
      {/* LOGO */}
      <div className="py-3 text-center">
        <img src="/logo192.png" alt="logo" style={{ height: 36 }} />
      </div>

      {/* GREETING + ACTION */}
      <div className="px-3 mb-2 d-flex align-items-center justify-content-between">
        <div>
          <div className="small text-muted">Selamat pagi,</div>
          <div className="h5 fw-bold mb-0">Jack Chaiss</div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button className="btn btn-outline-secondary rounded-pill d-flex align-items-center gap-2">
            <Search size={16} />
            Cari
          </button>
          <button className="btn btn-primary rounded-pill d-flex align-items-center gap-2 px-3">
            <Plus size={18} />
            Buat Pengiriman
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="px-3 mb-3">
        <div className="input-group shadow-sm rounded-pill overflow-hidden">
          <span className="input-group-text bg-white border-0">
            <Search size={16} />
          </span>
          <input type="search" className="form-control border-0" placeholder="Cari pengiriman" />
          <button className="btn btn-primary">Cari</button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="px-3 d-flex gap-3 mb-3">
        <div className="flex-fill bg-white rounded-3 p-3 shadow-sm d-flex align-items-center justify-content-between">
          <div>
            <div className="small text-muted">Sedang Berlangsung</div>
            <div className="h4 fw-bold">3</div>
          </div>
          <div className="text-center">
            <div
              className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center"
              style={{ width: 48, height: 48 }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              </svg>
            </div>
            <div className="small text-muted mt-1"> </div>
          </div>
        </div>

        <div className="flex-fill bg-white rounded-3 p-3 shadow-sm d-flex align-items-center justify-content-between">
          <div>
            <div className="small text-muted">Pengiriman Selesai</div>
            <div className="h4 fw-bold">10</div>
          </div>
          <div className="text-center">
            <div
              className="bg-warning text-dark rounded-circle d-inline-flex align-items-center justify-content-center"
              style={{ width: 48, height: 48 }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="flex-grow-1 overflow-auto px-3">
        <h6 className="fw-semibold mb-2">Pengiriman Aktif</h6>

        <div className="d-flex flex-column gap-3 mb-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3 shadow-sm p-3 d-flex align-items-center justify-content-between"
            >
              <div style={{ flex: 1 }}>
                <div className="mb-2 d-flex align-items-center gap-2">
                  <span className="badge bg-primary">JDK-SKLD-110</span>
                </div>
                <div className="fw-semibold">In Transit</div>
                <div className="text-muted small">at @destination0{i}</div>
                <div className="text-muted small mt-2">
                  Penerima
                  <br />
                  Pak Habibie, Pak Eduardo, Bu Puan, etc.
                </div>
              </div>

              <div className="d-flex flex-column align-items-end ms-3">
                <div style={{ width: 96, height: 64 }}>
                  <svg
                    width="96"
                    height="64"
                    viewBox="0 0 96 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect
                      x="6"
                      y="18"
                      width="60"
                      height="36"
                      rx="6"
                      fill="#F8F9FA"
                      stroke="#E9ECEF"
                    />
                    <rect
                      x="68"
                      y="24"
                      width="22"
                      height="22"
                      rx="4"
                      fill="#FFD8A8"
                      stroke="#F1C27D"
                    />
                  </svg>
                </div>
                <button className="btn btn-outline-secondary btn-sm mt-2">Lihat Detail</button>
              </div>
            </div>
          ))}
        </div>

        <h6 className="fw-semibold mb-2">Selesai Dikirim</h6>
        <div className="d-flex flex-column gap-3 mb-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3 shadow-sm p-3 d-flex align-items-center justify-content-between"
            >
              <div>
                <div className="fw-semibold">Dokumen A</div>
                <div className="text-muted small">
                  Penerima
                  <br />
                  Pak Habibie, Pak Eduardo, Bu Puan, etc.
                </div>
              </div>
              <div>
                <button className="btn btn-outline-secondary btn-sm">Lihat Detail</button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* BOTTOM NAV */}
      <nav className="bg-white border-top py-3 position-relative" style={{ zIndex: 20 }}>
        <div className="container d-flex align-items-center justify-content-between px-0">
          <div className="d-flex gap-3 align-items-center">
            <div className="text-center text-primary">
              <Home size={20} />
              <div className="small">Home</div>
            </div>

            <div className="text-center text-muted">
              <Bell size={20} />
              <div className="small">Notifikasi</div>
            </div>
          </div>

          <div style={{ width: 76 }} />

          <div className="d-flex gap-3 align-items-center">
            <div className="text-center text-muted">
              <History size={20} />
              <div className="small">Riwayat</div>
            </div>
            <div className="text-center text-muted">
              <div style={{ width: 20, height: 20 }} />
              <div className="small">Profil</div>
            </div>
          </div>

          {/* FAB */}
          <button
            type="button"
            className="btn btn-primary rounded-circle d-flex align-items-center justify-content-center position-absolute"
            style={{ width: 64, height: 64, left: "50%", transform: "translateX(-50%)", top: -32 }}
          >
            <Plus size={28} />
          </button>
        </div>
      </nav>
    </div>
  );
}
