import { Bell, Search, SlidersHorizontal } from "lucide-react";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import IncomingShipmentCard from "@/components/user/IncomingShipmentCard";
import { userIncomingShipments } from "@/data/userDummyData";

const filters = ["Semua", "Menunggu", "Diterima", "Bermasalah"];

export default function IncomingUserPage() {
  return (
    <UserMobileLayout>
      <div className="px-3 pt-4 pb-3">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="h3 fw-bold mb-2">Penerimaan Saya</h1>
            <p className="text-secondary mb-0">Lihat pengiriman yang ditujukan untuk kamu.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm"
            style={{ width: 52, height: 52 }}
          >
            <Bell size={24} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        <div className="input-group bg-white border rounded-4 shadow-sm overflow-hidden mb-3">
          <span className="input-group-text bg-white border-0">
            <Search size={24} className="text-secondary" />
          </span>
          <input
            type="search"
            className="form-control border-0"
            placeholder="Cari kode, judul, atau pengirim"
            style={{ minHeight: 52 }}
          />
          <button className="btn btn-light border-0">
            <SlidersHorizontal size={22} />
          </button>
        </div>

        <div className="d-flex gap-2 overflow-auto pb-2 mb-3">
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

        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="fw-bold">
            <span className="text-primary">5</span> Penerimaan
          </div>

          <div className="text-secondary">
            Urutkan: <span className="text-dark fw-bold">Terbaru</span>
          </div>
        </div>

        <div className="d-flex flex-column gap-2">
          {userIncomingShipments.map((item) => (
            <IncomingShipmentCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </UserMobileLayout>
  );
}
