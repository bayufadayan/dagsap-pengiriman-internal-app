import { Bell, Plus, ChevronRight, Box } from "lucide-react";
import { Link } from "react-router-dom";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import SummaryCard from "@/components/user/SummaryCard";
import ShipmentCard from "@/components/user/ShipmentCard";
import { userSummary, userShipments, incomingShipments } from "@/data/userDummyData";

export default function DashboardUserPage() {
  return (
    <UserMobileLayout>
      <div className="px-3 pt-4 pb-3">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="h4 fw-bold mb-1">Halo, Bayu 👋</h1>
            <p className="text-secondary small mb-0">Pantau pengiriman internalmu di sini.</p>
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

        <Link to="/user/create-shipment" className="text-decoration-none">
          <section
            className="bg-white border rounded-4 p-3 shadow-sm mb-4 overflow-hidden position-relative"
            style={{
              background: "linear-gradient(135deg, rgba(13,110,253,.08), rgba(255,255,255,1))",
            }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-4 bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
                style={{ width: 58, height: 58 }}
              >
                <Box size={30} />
              </div>

              <div className="flex-grow-1 text-dark">
                <h2 className="h6 fw-bold mb-1">Buat Pengiriman Baru</h2>
                <p className="small text-secondary mb-3">
                  Kirim dokumen atau paket ke tujuan internal perusahaan.
                </p>

                <button className="btn btn-primary btn-sm rounded-3 px-4 fw-semibold">
                  <Plus size={16} className="me-1" />
                  Buat Sekarang
                </button>
              </div>

              <ChevronRight className="text-secondary" />
            </div>
          </section>
        </Link>

        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h6 fw-bold mb-0">Ringkasan Pengiriman</h2>
            <Link to="/user/shipments" className="small fw-semibold text-decoration-none">
              Lihat semua
            </Link>
          </div>

          <div className="d-flex gap-2">
            {userSummary.map((item) => (
              <SummaryCard key={item.label} item={item} />
            ))}
          </div>
        </section>

        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h6 fw-bold mb-0">Pengiriman Terbaru</h2>
            <Link to="/user/shipments" className="small fw-semibold text-decoration-none">
              Lihat semua
            </Link>
          </div>

          <div className="d-flex flex-column gap-2">
            {userShipments.slice(0, 3).map((shipment) => (
              <ShipmentCard key={shipment.id} shipment={shipment} compact />
            ))}
          </div>
        </section>

        <section>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h6 fw-bold mb-0">Penerimaan Untuk Saya</h2>
            <Link to="/user/incoming" className="small fw-semibold text-decoration-none">
              Lihat semua
            </Link>
          </div>

          <div className="d-flex flex-column gap-2">
            {incomingShipments.map((item) => (
              <article key={item.id} className="bg-white border rounded-4 p-3 shadow-sm">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-4 d-flex align-items-center justify-content-center"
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

                  <ChevronRight className="text-secondary" />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </UserMobileLayout>
  );
}
