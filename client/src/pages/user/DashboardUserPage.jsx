import { Bell, Plus, ChevronRight, Box } from "lucide-react";
import { Link } from "react-router-dom";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import SummaryCard from "@/components/user/SummaryCard";
import ShipmentCard from "@/components/user/ShipmentCard";
import { userSummary, userShipments, incomingShipments } from "@/data/userDummyData";

export default function DashboardUserPage() {
  return (
    <UserMobileLayout>
      <div className="px-3 px-lg-4 pt-4 pb-3 pb-lg-4">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-start gap-3 mb-4">
          <div>
            <h1 className="h3 fw-bold mb-1">Halo, Bayu 👋</h1>
            <p className="text-secondary mb-0">
              Pantau pengiriman, penerimaan, dan aktivitas internal dari satu tempat.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm align-self-start"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={20} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </div>

        <div className="row g-4">
          <div className="col-12 col-xl-8">
            <Link to="/user/create-shipment" className="text-decoration-none">
              <section
                className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm mb-4 overflow-hidden position-relative"
                style={{
                  background: "linear-gradient(135deg, rgba(13,110,253,.08), rgba(255,255,255,1))",
                }}
              >
                <div className="d-flex align-items-center gap-3 gap-lg-4">
                  <div
                    className="rounded-4 bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 64, height: 64 }}
                  >
                    <Box size={32} />
                  </div>

                  <div className="flex-grow-1 text-dark">
                    <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
                      <div>
                        <h2 className="h5 fw-bold mb-1">Buat Pengiriman Baru</h2>
                        <p className="text-secondary mb-0">
                          Kirim dokumen atau paket ke tujuan internal perusahaan.
                        </p>
                      </div>

                      <button className="btn btn-primary btn-sm rounded-3 px-4 fw-semibold align-self-start">
                        <Plus size={16} className="me-1" />
                        Buat Sekarang
                      </button>
                    </div>
                  </div>

                  <ChevronRight className="text-secondary d-none d-lg-block" />
                </div>
              </section>
            </Link>

            <section className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Ringkasan Pengiriman</h2>
                <Link to="/user/shipments" className="small fw-semibold text-decoration-none">
                  Lihat semua
                </Link>
              </div>

              <div className="row row-cols-1 row-cols-md-3 g-3">
                {userSummary.map((item) => (
                  <div key={item.label} className="col">
                    <SummaryCard item={item} />
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Pengiriman Terbaru</h2>
                <Link to="/user/shipments" className="small fw-semibold text-decoration-none">
                  Lihat semua
                </Link>
              </div>

              <div className="row row-cols-1 row-cols-xxl-2 g-3">
                {userShipments.slice(0, 3).map((shipment) => (
                  <div key={shipment.id} className="col">
                    <ShipmentCard shipment={shipment} compact />
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="col-12 col-xl-4">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Penerimaan Untuk Saya</h2>
                <Link to="/user/incoming" className="small fw-semibold text-decoration-none">
                  Lihat semua
                </Link>
              </div>

              <div className="d-flex flex-column gap-3">
                {incomingShipments.map((item) => (
                  <article key={item.id} className="bg-light border rounded-4 p-3">
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: 52,
                          height: 52,
                          backgroundColor: "#F3E8FF",
                          color: "#7C3AED",
                        }}
                      >
                        <Box size={24} />
                      </div>

                      <div className="flex-grow-1">
                        <div className="fw-bold">{item.id}</div>
                        <div className="small fw-semibold">{item.title}</div>
                        <div className="small text-secondary">
                          {item.itemCount} barang • Dari: {item.sender}
                        </div>
                      </div>

                      <ChevronRight className="text-secondary flex-shrink-0" />
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Shortcut Cepat</h2>

              <div className="d-grid gap-2">
                <Link to="/user/shipments" className="btn btn-outline-primary rounded-3">
                  Buka Daftar Pengiriman
                </Link>
                <Link to="/user/incoming" className="btn btn-outline-primary rounded-3">
                  Cek Penerimaan Masuk
                </Link>
                <Link to="/user/profile" className="btn btn-outline-secondary rounded-3">
                  Lihat Profil
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserMobileLayout>
  );
}
