import { Bell, Search, SlidersHorizontal } from "lucide-react";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import ShipmentCard from "@/components/user/ShipmentCard";
import { userShipments } from "@/data/userDummyData";

const filters = ["Semua", "Aktif", "Menunggu", "Selesai", "Dibatalkan"];

export default function ShipmentsUserPage() {
  return (
    <UserMobileLayout>
      <div className="px-3 pt-4 pb-3">
        <header className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h1 className="h3 fw-bold mb-1">Pengiriman Saya</h1>
            <p className="text-secondary mb-0">Pantau semua pengiriman yang kamu buat.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm"
            style={{ width: 44, height: 44 }}
          >
            <Bell size={20} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="input-group bg-white border rounded-4 shadow-sm overflow-hidden mb-3">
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

        <div className="d-flex gap-2 overflow-auto pb-2 mb-2">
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

        <div className="d-flex justify-content-between align-items-center mb-2">
          <div className="fw-bold text-primary small">12 Pengiriman</div>
          <div className="small text-secondary">
            Urutkan: <span className="fw-semibold text-dark">Terbaru</span>
          </div>
        </div>

        <div className="d-flex flex-column gap-2">
          {userShipments.map((shipment) => (
            <ShipmentCard key={shipment.id} shipment={shipment} />
          ))}
        </div>

        <div className="bg-primary-subtle border border-primary-subtle rounded-4 p-3 mt-3 d-flex justify-content-between align-items-center">
          <div>
            <div className="fw-bold small">Tidak menemukan pengiriman?</div>
            <div className="small text-secondary">Coba gunakan kata kunci atau ubah filter.</div>
          </div>

          <button className="btn btn-outline-primary btn-sm rounded-3">Reset Filter</button>
        </div>
      </div>
    </UserMobileLayout>
  );
}
