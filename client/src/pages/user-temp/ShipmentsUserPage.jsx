import { Bell, Search, SlidersHorizontal } from "lucide-react";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import ShipmentCard from "@/components/user/ShipmentCard";
import { userShipments } from "@/data/userDummyData";

const filters = ["Semua", "Aktif", "Menunggu", "Selesai", "Dibatalkan"];

export default function ShipmentsUserPage() {
  return (
    <UserMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Pengiriman</p>
            <h1 className="display-6 fw-bold mb-1">Pengiriman Saya</h1>
            <p className="text-secondary mb-0">Pantau semua pengiriman yang kamu buat.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={20} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="row g-4">
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            <div className="input-group bg-white border rounded-4 shadow-sm overflow-hidden">
              <span className="input-group-text bg-white border-0">
                <Search size={18} className="text-secondary" />
              </span>
              <input
                type="search"
                className="form-control border-0"
                placeholder="Cari kode atau judul pengiriman..."
              />
              <button className="btn btn-light border-0">
                <SlidersHorizontal size={18} />
              </button>
            </div>

            <div className="d-flex gap-2 overflow-auto pb-2 d-xxl-none">
              {filters.map((filter, index) => (
                <button
                  key={filter}
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 ${
                    index === 0 ? "btn-primary" : "btn-light border"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-1">
              <div className="fw-bold text-primary small">12 Pengiriman</div>
              <div className="small text-secondary">
                Urutkan: <span className="fw-semibold text-dark">Terbaru</span>
              </div>
            </div>

            <div className="row row-cols-1 row-cols-xxl-2 g-3">
              {userShipments.map((shipment) => (
                <div key={shipment.id} className="col">
                  <ShipmentCard shipment={shipment} />
                </div>
              ))}
            </div>

            <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-3 mt-1 d-flex justify-content-between align-items-center">
              <div>
                <div className="fw-bold small">Tidak menemukan pengiriman?</div>
                <div className="small text-secondary">
                  Coba gunakan kata kunci atau ubah filter.
                </div>
              </div>

              <button className="btn btn-outline-primary btn-sm rounded-3">Reset Filter</button>
            </div>
          </div>

          <div className="col-12 col-xxl-4 d-none d-xxl-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Filter Cepat</h2>

              <div className="d-grid gap-2">
                {filters.map((filter, index) => (
                  <button
                    key={filter}
                    type="button"
                    className={`btn text-start rounded-3 ${
                      index === 0 ? "btn-primary" : "btn-light border"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </section>

            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm">
              <h2 className="h5 fw-bold mb-3">Ringkasan</h2>

              <div className="d-grid gap-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Aktif</span>
                  <span className="fw-bold text-primary">3</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Menunggu</span>
                  <span className="fw-bold text-warning">1</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Selesai</span>
                  <span className="fw-bold text-success">8</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Dibatalkan</span>
                  <span className="fw-bold text-danger">1</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserMobileLayout>
  );
}
