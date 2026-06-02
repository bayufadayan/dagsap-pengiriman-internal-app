import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Package,
  UserRound,
  Box,
  Info,
  FileText,
  History,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import UserLayout from "@/layouts/UserLayout";
import { MyButton } from "@/components/ui/MyButton";
import { getShipmentByCodeApi, receiveShipmentApi } from "@/api/shipmentService";
import useAuthStore from "@/stores/authStore"; // Butuh buat ngecek ID user saat ini

function PurpleBadge({ children }) {
  return (
    <span
      className="badge rounded-pill px-3 py-2"
      style={{ backgroundColor: "#F3E8FF", color: "#7C3AED" }}
    >
      {children}
    </span>
  );
}

function SectionCard({ title, icon: Icon, children }) {
  return (
    <section className="bg-white border rounded-4 p-4 shadow-sm">
      <h2 className="h6 fw-bold text-primary mb-4 d-flex align-items-center gap-2">
        <Icon size={20} />
        {title}
      </h2>
      {children}
    </section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="row py-2 border-bottom mb-2">
      <div className="col-5 text-secondary small">{label}</div>
      <div className="col-7 fw-semibold small text-end">{value}</div>
    </div>
  );
}

function formatDateTime(isoString) {
  if (!isoString) return "-";
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function IncomingDetailUserPage() {
  const { id } = useParams(); // id ini bentuknya SPID-xxxx
  const navigate = useNavigate();
  const { user } = useAuthStore(); // Ambil data user yg lagi login

  const [shipment, setShipment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReceiving, setIsReceiving] = useState(false);
  const [error, setError] = useState(null);

  const fetchDetail = async () => {
    setIsLoading(true);
    try {
      const res = await getShipmentByCodeApi(id);
      if (res.success) setShipment(res.data);
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Gagal memuat detail penerimaan.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id) fetchDetail();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleReceive = async () => {
    if (!confirm("Apakah kamu yakin sudah menerima barang ini?")) return;

    setIsReceiving(true);
    try {
      // Ingat: Backend butuh ID database (angka), bukan SPID-xxx
      await receiveShipmentApi(shipment.id, { notes: "Diterima dengan baik oleh sistem" });
      alert("Barang berhasil dikonfirmasi!");
      fetchDetail(); // Refresh data biar tombol hilang dan status berubah
    } catch (err) {
      alert(err?.response?.data?.message || "Gagal mengkonfirmasi barang.");
    } finally {
      setIsReceiving(false);
    }
  };

  if (isLoading) {
    return (
      <UserLayout hideBottomNav>
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
          <Loader2 size={40} className="text-primary animate-spin" />
        </div>
      </UserLayout>
    );
  }

  if (error || !shipment) {
    return (
      <UserLayout hideBottomNav>
        <div className="p-4 text-center mt-5">
          <h2 className="h5 fw-bold text-danger">Oops!</h2>
          <p className="text-secondary">{error}</p>
          <button className="btn btn-outline-primary mt-3" onClick={() => navigate(-1)}>
            Kembali
          </button>
        </div>
      </UserLayout>
    );
  }

  // Cari rute mana yang ditujukan untuk user ini
  const myRoute = shipment.routes?.find((r) => r.recipient_user_id === user.id) || {};
  const isMyTurn = shipment.status !== "PENDING" && shipment.status !== "CANCELLED";
  const isReceived = myRoute.status === "RECEIVED";

  return (
    <UserLayout hideBottomNav>
      <div className="min-vh-100 bg-light d-flex flex-column">
        <header className="d-flex align-items-center justify-content-between px-4 pt-4 pb-3 bg-white border-bottom sticky-top">
          <button
            className="btn btn-light rounded-circle p-2 border shadow-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="h5 fw-bold mb-0">Detail Penerimaan</h1>
          <div style={{ width: 36 }}></div>
        </header>

        <main
          className="flex-grow-1 px-3 py-4 px-lg-4 d-flex flex-column gap-3 mx-auto w-100"
          style={{ maxWidth: 800 }}
        >
          {/* KARTU HEADER */}
          <section className="bg-white border rounded-4 p-4 shadow-sm position-relative overflow-hidden">
            <div className="position-absolute top-0 end-0 p-4 opacity-10">
              <Package size={100} />
            </div>
            <div className="d-flex flex-column position-relative z-1">
              <div className="mb-2">
                <PurpleBadge>{shipment.shipment_code}</PurpleBadge>
              </div>
              <h2 className="h4 fw-bold mb-2">{shipment.title}</h2>
              <p className="text-secondary mb-3">
                {shipment.description || "Tidak ada deskripsi tambahan"}
              </p>

              <div className="d-flex align-items-center gap-3 mt-2 bg-light p-3 rounded-3 border">
                <div className="d-flex align-items-center gap-2">
                  <Box size={18} className="text-primary" />
                  <span className="fw-semibold small">{shipment.items?.length || 0} Barang</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <UserRound size={18} className="text-primary" />
                  <span className="small">
                    Dari: <b>{shipment.creator?.fullname || "Admin"}</b>
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* KARTU INFO PENERIMAAN */}
          <SectionCard title="Informasi Penerimaan" icon={Info}>
            <InfoRow label="Ruangan Tujuan" value={myRoute.location?.name || "-"} />
            <InfoRow
              label="Urutan Rute"
              value={`Ke-${myRoute.route_order} dari ${shipment.routes?.length}`}
            />
            <InfoRow
              label="Status Barang"
              value={
                isReceived ? (
                  <span className="text-success fw-bold">✓ Sudah Diterima</span>
                ) : (
                  <span className="text-warning fw-bold">⌛ Menunggu Diterima</span>
                )
              }
            />
            {isReceived && (
              <InfoRow label="Waktu Terima" value={formatDateTime(myRoute.receive_at)} />
            )}
          </SectionCard>

          {/* KARTU DAFTAR BARANG */}
          <SectionCard title="Daftar Barang Bawaan" icon={Box}>
            {shipment.items?.map((item) => (
              <div key={item.id} className="d-flex align-items-center gap-3 py-3 border-bottom">
                <div
                  className="rounded-4 bg-light border d-flex align-items-center justify-content-center"
                  style={{ width: 48, height: 48 }}
                >
                  <Box size={24} className="text-primary" />
                </div>
                <div className="flex-grow-1">
                  <div className="fw-bold small mb-1">{item.item_name}</div>
                  <div className="small text-secondary text-capitalize">
                    {item.item_type} - {item.item_code}
                  </div>
                </div>
              </div>
            ))}
          </SectionCard>

          {/* KARTU CATATAN */}
          {myRoute.notes && (
            <SectionCard title="Catatan Khusus Buat Kamu" icon={FileText}>
              <div className="alert alert-warning mb-0 small rounded-3 border-0">
                "{myRoute.notes}"
              </div>
            </SectionCard>
          )}

          {/* KARTU LOG */}
          <SectionCard title="Riwayat Tracking" icon={History}>
            {shipment.logs?.map((log, index) => (
              <div key={log.id} className="d-flex gap-3">
                <div className="d-flex flex-column align-items-center">
                  <span
                    className="rounded-circle bg-primary d-inline-block z-2"
                    style={{ width: 12, height: 12, margin: "4px" }}
                  />
                  {index < shipment.logs.length - 1 && (
                    <div
                      className="bg-primary-subtle"
                      style={{ width: 2, minHeight: 30, marginTop: "-4px", marginBottom: "-4px" }}
                    />
                  )}
                </div>
                <div className="pb-3 pt-1">
                  <div className="small text-secondary mb-1">
                    {formatDateTime(log.createdAt)} - <b>{log.actor?.fullname}</b>
                  </div>
                  <div className="small fw-semibold">{log.description}</div>
                </div>
              </div>
            ))}
          </SectionCard>
        </main>

        {/* TOMBOL KONFIRMASI MUNCUL KALAU BELUM DITERIMA DAN SUDAH JALAN */}
        {isMyTurn && !isReceived && (
          <footer className="p-4 bg-white border-top shadow-lg sticky-bottom">
            <div className="mx-auto" style={{ maxWidth: 800 }}>
              <MyButton onClick={handleReceive} disabled={isReceiving} className="py-3 shadow-sm">
                {isReceiving ? (
                  <>
                    <Loader2 size={20} className="me-2 animate-spin d-inline" /> Memproses...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={20} className="me-2 d-inline" /> Konfirmasi Terima Barang
                  </>
                )}
              </MyButton>
            </div>
          </footer>
        )}
      </div>
    </UserLayout>
  );
}
