import {
  ArrowLeft,
  MoreVertical,
  Package,
  MapPin,
  CalendarDays,
  Phone,
  Star,
  ChevronRight,
  CheckCircle2,
  Circle,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import { shipmentDetail } from "@/data/userDummyData";

export default function ShipmentDetailUserPage() {
  const navigate = useNavigate();

  return (
    <UserMobileLayout maxWidth={1280}>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex align-items-center justify-content-between mb-3">
          <button className="btn btn-link text-dark p-0" onClick={() => navigate(-1)}>
            <ArrowLeft size={22} />
          </button>

          <h1 className="h6 fw-bold mb-0">Detail Pengiriman</h1>

          <button className="btn btn-link text-dark p-0">
            <MoreVertical size={22} />
          </button>
        </header>

        <section className="bg-white border rounded-4 p-3 shadow-sm mb-3">
          <div className="d-flex justify-content-between mb-3">
            <span className="badge bg-primary-subtle text-primary rounded-pill">
              {shipmentDetail.id}
            </span>
            <span className="badge bg-primary-subtle text-primary rounded-pill">
              {shipmentDetail.status}
            </span>
          </div>

          <h2 className="h5 fw-bold mb-2">{shipmentDetail.title}</h2>
          <p className="text-secondary small mb-3">{shipmentDetail.description}</p>

          <div className="row text-center border-top border-bottom py-3 mb-3">
            <div className="col border-end">
              <Package size={16} className="me-1 text-secondary" />
              <span className="small fw-semibold">{shipmentDetail.itemCount} Barang</span>
            </div>
            <div className="col">
              <MapPin size={16} className="me-1 text-secondary" />
              <span className="small fw-semibold">{shipmentDetail.routeCount} Tujuan</span>
            </div>
          </div>

          <div className="small text-secondary mb-3">
            <CalendarDays size={15} className="me-1" />
            Dibuat: {shipmentDetail.createdAt}
          </div>

          <div className="bg-primary-subtle text-primary rounded-4 p-3 small fw-semibold d-flex justify-content-between">
            <span>Pengiriman ini akan kembali ke pengirim setelah selesai.</span>
            <ChevronRight size={18} />
          </div>
        </section>

        <section className="bg-white border rounded-4 p-3 shadow-sm mb-3">
          <div className="d-flex justify-content-between mb-3">
            <h2 className="h6 fw-bold mb-0">Progress Pengiriman</h2>
            <button className="btn btn-link btn-sm p-0 text-decoration-none">Lihat detail</button>
          </div>

          {[
            "Pengajuan dibuat",
            "Driver ditugaskan",
            "Barang diambil",
            "Dalam perjalanan ke HRD",
            "Menunggu tujuan berikutnya",
            "Selesai",
          ].map((item, index) => {
            const done = index < 3;
            const active = index === 3;

            return (
              <div key={item} className="d-flex gap-3">
                <div className="d-flex flex-column align-items-center">
                  {done ? (
                    <CheckCircle2 size={20} className="text-success" />
                  ) : active ? (
                    <span
                      className="rounded-circle bg-primary d-inline-block"
                      style={{ width: 18, height: 18 }}
                    />
                  ) : (
                    <Circle size={18} className="text-secondary" />
                  )}

                  {index < 5 && (
                    <div className="bg-secondary-subtle" style={{ width: 2, minHeight: 42 }} />
                  )}
                </div>

                <div className="pb-3">
                  <div className={`small fw-bold ${active ? "text-primary" : "text-dark"}`}>
                    {item}
                  </div>
                  <div className="small text-secondary">
                    {active ? "Saat ini menuju tujuan ke-2" : "Hari ini, 08:30"}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        <section className="bg-white border rounded-4 p-3 shadow-sm mb-3">
          <div className="d-flex justify-content-between mb-3">
            <h2 className="h6 fw-bold mb-0">Driver</h2>
            <span className="badge bg-success-subtle text-success rounded-pill">
              {shipmentDetail.driver.status}
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle bg-primary-subtle d-flex align-items-center justify-content-center"
              style={{ width: 58, height: 58 }}
            >
              👨
            </div>

            <div className="flex-grow-1">
              <div className="fw-bold">{shipmentDetail.driver.name}</div>
              <div className="small text-secondary">
                <Star size={14} className="text-warning" /> {shipmentDetail.driver.rating}
              </div>
              <div className="small text-secondary">
                <Phone size={14} /> {shipmentDetail.driver.phone}
              </div>
            </div>
          </div>

          <button className="btn btn-outline-primary w-100 rounded-3 mt-3">
            <Phone size={16} className="me-1" />
            Hubungi Driver
          </button>
        </section>

        <section className="bg-white border rounded-4 p-3 shadow-sm mb-3">
          <div className="d-flex justify-content-between mb-3">
            <h2 className="h6 fw-bold mb-0">Daftar Tujuan</h2>
            <span className="small text-secondary">{shipmentDetail.routeCount} Tujuan</span>
          </div>

          {shipmentDetail.routes.map((route) => (
            <div key={route.order} className="d-flex align-items-center gap-3 py-2 border-bottom">
              <div
                className={`rounded-circle d-flex align-items-center justify-content-center fw-bold small ${
                  route.status === "Tujuan Saat Ini"
                    ? "bg-primary text-white"
                    : route.status === "Selesai"
                      ? "bg-success-subtle text-success"
                      : "bg-secondary-subtle text-secondary"
                }`}
                style={{ width: 28, height: 28 }}
              >
                {route.order}
              </div>

              <div className="flex-grow-1">
                <div className="fw-semibold small">{route.name}</div>
                <div className="small text-secondary">{route.person}</div>
              </div>

              <div className="text-end">
                <span className="badge bg-light text-secondary rounded-pill">{route.status}</span>
                <div className="small text-secondary mt-1">{route.time}</div>
              </div>

              <ChevronRight size={18} className="text-secondary" />
            </div>
          ))}
        </section>

        <section className="bg-white border rounded-4 p-3 shadow-sm mb-3">
          <div className="d-flex justify-content-between mb-3">
            <h2 className="h6 fw-bold mb-0">Barang / Dokumen</h2>
            <span className="small text-secondary">{shipmentDetail.itemCount} Barang</span>
          </div>

          {shipmentDetail.items.map((item) => (
            <div key={item.code} className="d-flex align-items-center gap-3 py-3 border-bottom">
              <div
                className="rounded-4 bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
                style={{ width: 48, height: 48 }}
              >
                <Package size={22} />
              </div>

              <div className="flex-grow-1">
                <div className="fw-bold small">{item.name}</div>
                <span className="badge bg-light text-secondary">{item.code}</span>
                <p className="small text-secondary mb-0 mt-1">{item.description}</p>
              </div>

              <span className="badge bg-success-subtle text-success rounded-pill">
                {item.status}
              </span>
            </div>
          ))}
        </section>

        <section className="bg-white border rounded-4 p-3 shadow-sm mb-3">
          <div className="d-flex justify-content-between mb-3">
            <h2 className="h6 fw-bold mb-0">Riwayat Aktivitas</h2>
            <button className="btn btn-link btn-sm p-0 text-decoration-none">Lihat semua</button>
          </div>

          {shipmentDetail.activities.map((activity, index) => (
            <div key={activity} className="d-flex gap-3">
              <div className="d-flex flex-column align-items-center">
                <span
                  className="rounded-circle bg-primary d-inline-block"
                  style={{ width: 10, height: 10 }}
                />
                {index < shipmentDetail.activities.length - 1 && (
                  <div className="bg-primary" style={{ width: 2, minHeight: 36 }} />
                )}
              </div>

              <div className="pb-3">
                <div className="small text-secondary">Hari ini, 09:15</div>
                <div className="small fw-semibold">{activity}</div>
              </div>
            </div>
          ))}
        </section>

        <button className="btn btn-outline-danger w-100 rounded-3 py-3 fw-semibold">
          <Trash2 size={18} className="me-2" />
          Batalkan Pengiriman
        </button>

        <p className="small text-secondary text-center mt-2 mb-0">
          Pembatalan hanya dapat dilakukan sebelum barang diambil driver.
        </p>
      </div>
    </UserMobileLayout>
  );
}
