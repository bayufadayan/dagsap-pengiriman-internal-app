import { Link } from "react-router-dom";
import { Plus, ChevronRight, Box } from "lucide-react";

export default function CallToAction() {
  return (
    <Link to="/user/create-shipment" className="text-decoration-none text-dark">
      <section
        className="bg-white border rounded-4 px-3 py-3 px-lg-4 py-lg-3 shadow-sm position-relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(29,114,184,.08), rgba(255,255,255,1) 68%)",
        }}
      >
        <div className="d-flex align-items-center gap-3 gap-lg-4">
          <div className="flex-grow-1" style={{ minWidth: 0 }}>
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 52, height: 52 }}
              >
                <Box size={26} />
              </div>

              <div className="flex-grow-1" style={{ minWidth: 0 }}>
                <h2
                  className="fw-bold mb-1 text-truncate"
                  style={{
                    fontSize: "clamp(1rem, 2vw, 1.25rem)",
                  }}
                >
                  Buat Pengiriman Baru
                </h2>

                <p className="text-secondary mb-0 small line-clamp-2" style={{ lineHeight: 1.45 }}>
                  Ajukan pengiriman dokumen atau barang ke penerima internal perusahaan.
                </p>
              </div>
            </div>

            <div className="d-flex justify-content-start mt-3 ps-0 ps-lg-1">
              <span className="btn btn-primary btn-sm rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2">
                <Plus size={15} />
                Buat Sekarang
              </span>
            </div>
          </div>

          <span
            className="rounded-circle bg-white border d-none d-md-inline-flex align-items-center justify-content-center flex-grow-0 flex-shrink-0"
            style={{ width: 36, height: 36 }}
          >
            <ChevronRight size={18} className="text-secondary" />
          </span>
        </div>
      </section>
    </Link>
  );
}
