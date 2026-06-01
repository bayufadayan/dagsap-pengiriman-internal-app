import { Bell, Search, SlidersHorizontal } from "lucide-react";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import IncomingShipmentCard from "@/components/user/IncomingShipmentCard";
import { userIncomingShipments } from "@/data/userDummyData";

const filters = ["Semua", "Menunggu", "Diterima", "Bermasalah"];

export default function IncomingUserPage() {
  return (
    <UserMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Penerimaan</p>
            <h1 className="display-6 fw-bold mb-1">Penerimaan Saya</h1>
            <p className="text-secondary mb-0">Lihat pengiriman yang ditujukan untuk kamu.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={24} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="row g-4">
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            <div className="input-group bg-white border rounded-4 shadow-sm overflow-hidden">
              <span className="input-group-text bg-white border-0">
                <Search size={22} className="text-secondary" />
              </span>
              <input
                type="search"
                className="form-control border-0"
                placeholder="Cari kode, judul, atau pengirim"
                style={{ minHeight: 52 }}
              />
              <button className="btn btn-light border-0">
                <SlidersHorizontal size={20} />
              </button>
            </div>

            <div className="d-flex gap-2 overflow-auto pb-2 d-xxl-none">
              {filters.map((filter, index) => (
                <button
                  key={filter}
                  type="button"
                  className={`btn rounded-pill px-4 ${
                    index === 0 ? "btn-primary" : "btn-light border"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-1">
              <div className="fw-bold">
                <span className="text-primary">5</span> Penerimaan
              </div>

              <div className="text-secondary">
                Urutkan: <span className="text-dark fw-bold">Terbaru</span>
              </div>
            </div>

            <div className="row row-cols-1 row-cols-xxl-2 g-3">
              {userIncomingShipments.map((item) => (
                <div key={item.id} className="col">
                  <IncomingShipmentCard item={item} />
                </div>
              ))}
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
              <h2 className="h5 fw-bold mb-3">Status Hari Ini</h2>

              <div className="d-grid gap-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Menunggu</span>
                  <span className="fw-bold text-primary">3</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Diterima</span>
                  <span className="fw-bold text-success">1</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-secondary">Bermasalah</span>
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
