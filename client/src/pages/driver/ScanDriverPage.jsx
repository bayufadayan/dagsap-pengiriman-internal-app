import { ArrowLeft, Zap, Keyboard, Box } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";

export default function ScanDriverPage() {
  const navigate = useNavigate();

  return (
    <DriverMobileLayout hideBottomNav>
      <div className="min-vh-100 bg-white">
        <div
          className="px-3 px-lg-4 py-3 py-lg-4 mx-auto d-flex flex-column min-vh-100"
          style={{ maxWidth: 1440 }}
        >
          <header className="d-flex align-items-center justify-content-between gap-3 pb-3">
            <button
              type="button"
              className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
              onClick={() => navigate(-1)}
              style={{ width: 48, height: 48 }}
            >
              <ArrowLeft size={22} />
            </button>

            <div className="text-center flex-grow-1">
              <h1 className="h4 fw-bold mb-1">Scan Barang</h1>
              <p className="text-secondary mb-0 d-none d-sm-block">
                Arahkan kamera ke barcode barang.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-light border rounded-4 text-primary flex-shrink-0"
              style={{ minWidth: 64 }}
            >
              <Zap size={22} />
              <div style={{ fontSize: 11 }}>Flash</div>
            </button>
          </header>

          <main className="flex-grow-1 d-flex flex-column">
            <div className="row g-3 g-xl-4 flex-grow-1">
              <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column">
                <section
                  className="position-relative rounded-4 overflow-hidden flex-grow-1 shadow-sm"
                  style={{
                    minHeight: 420,
                    background: "radial-gradient(circle at center, #3b3b3b, #111111)",
                  }}
                >
                  <div
                    className="position-absolute top-50 start-50 translate-middle border border-primary rounded-4"
                    style={{
                      width: "min(70%, 360px)",
                      height: "min(48%, 260px)",
                      boxShadow: "0 0 24px rgba(13,110,253,.7)",
                    }}
                  />

                  <div
                    className="position-absolute start-50 translate-middle-x text-white rounded-pill px-4 py-2 text-center"
                    style={{
                      bottom: 32,
                      backgroundColor: "rgba(0,0,0,.7)",
                      maxWidth: "90%",
                    }}
                  >
                    Posisikan barcode di dalam frame
                  </div>
                </section>
              </div>

              <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column">
                <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm h-100 d-flex flex-column gap-3">
                  <div className="border rounded-4 p-3 d-flex align-items-center gap-3">
                    <div
                      className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 58, height: 58 }}
                    >
                      <Box size={30} />
                    </div>

                    <div className="flex-grow-1 overflow-hidden">
                      <div className="small text-secondary">Kode Pengiriman</div>
                      <div className="fs-4 fw-bold text-primary text-truncate">SPID-00024</div>
                      <div className="small text-secondary">1 dari 2 barang sudah discan</div>

                      <div className="progress mt-2" style={{ height: 6 }}>
                        <div className="progress-bar" style={{ width: "50%" }} />
                      </div>
                    </div>

                    <div className="fw-semibold text-secondary flex-shrink-0">50%</div>
                  </div>

                  <div className="bg-primary-subtle rounded-4 p-3">
                    <div className="fw-bold mb-1">Instruksi Scan</div>
                    <div className="small text-secondary">
                      Pastikan barcode terlihat jelas dan berada di tengah frame.
                    </div>
                  </div>

                  <button className="btn btn-outline-primary w-100 rounded-3 py-3 fw-semibold mt-auto">
                    <Keyboard size={20} className="me-2" />
                    Masukkan kode manual
                  </button>
                </section>
              </aside>
            </div>
          </main>
        </div>
      </div>
    </DriverMobileLayout>
  );
}
