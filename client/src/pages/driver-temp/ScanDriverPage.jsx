import { ArrowLeft, Zap, Keyboard, Box } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";

export default function ScanDriverPage() {
  const navigate = useNavigate();

  return (
    <DriverMobileLayout hideBottomNav>
      <div className="min-vh-100 d-flex flex-column px-3 px-lg-4 py-3 py-lg-4 bg-white">
        <header className="d-flex align-items-center justify-content-between pb-3">
          <button className="btn btn-light border rounded-4" onClick={() => navigate(-1)}>
            <ArrowLeft size={22} />
          </button>

          <div className="text-center">
            <h1 className="h4 fw-bold mb-1">Scan Barang</h1>
            <p className="text-secondary mb-0">Arahkan kamera ke barcode barang.</p>
          </div>

          <button className="btn btn-light border rounded-4 text-primary">
            <Zap size={22} />
            <div style={{ fontSize: 11 }}>Flash</div>
          </button>
        </header>

        <main className="flex-grow-1 d-flex flex-column">
          <div className="row g-4 flex-grow-1">
            <div className="col-12 col-xxl-8 d-flex flex-column">
              <section
                className="position-relative rounded-4 overflow-hidden flex-grow-1"
                style={{
                  minHeight: 380,
                  background: "radial-gradient(circle at center, #3b3b3b, #111111)",
                }}
              >
                <div
                  className="position-absolute top-50 start-50 translate-middle border border-primary rounded-4"
                  style={{
                    width: 280,
                    height: 220,
                    boxShadow: "0 0 24px rgba(13,110,253,.7)",
                  }}
                />

                <div
                  className="position-absolute start-50 translate-middle-x text-white rounded-pill px-4 py-2"
                  style={{
                    bottom: 32,
                    backgroundColor: "rgba(0,0,0,.7)",
                  }}
                >
                  Posisikan barcode di dalam frame
                </div>
              </section>
            </div>

            <div className="col-12 col-xxl-4 d-flex flex-column">
              <section className="bg-white border rounded-4 p-4 shadow-sm h-100 d-flex flex-column gap-3">
                <div className="border rounded-4 p-3 d-flex align-items-center gap-3">
                  <div
                    className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center"
                    style={{ width: 64, height: 64 }}
                  >
                    <Box size={32} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="text-secondary">Kode Pengiriman</div>
                    <div className="fs-3 fw-bold text-primary">SPID-00024</div>
                    <div className="small text-secondary">1 dari 2 barang sudah discan</div>
                    <div className="progress mt-2" style={{ height: 6 }}>
                      <div className="progress-bar" style={{ width: "50%" }} />
                    </div>
                  </div>

                  <div className="fw-semibold text-secondary">50%</div>
                </div>

                <button className="btn btn-outline-primary w-100 rounded-3 py-3 fw-semibold">
                  <Keyboard size={20} className="me-2" />
                  Masukkan kode manual
                </button>
              </section>
            </div>
          </div>
        </main>
      </div>
    </DriverMobileLayout>
  );
}
