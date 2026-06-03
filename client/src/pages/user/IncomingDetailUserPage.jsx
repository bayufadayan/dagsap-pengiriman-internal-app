import {
  ArrowLeft,
  Box,
  CheckCircle2,
  FileText,
  History,
  Info,
  Loader2,
  Package,
  UserRound,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import UserLayout from "@/layouts/UserLayout";
import { MyButton } from "@/components/ui/MyButton";

import useAuthStore from "@/stores/authStore";
import { useShipmentTrackingQuery } from "@/hooks/queries/useShipmentQueries";
import { useConfirmReceiveShipmentMutation } from "@/hooks/mutations/useShipmentMutations";
import { formatDateTime } from "@/lib/utils/date";
import { getApiErrorMessage } from "@/lib/utils/apiError";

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
      <h2 className="fs-6 fw-bold text-primary mb-4 d-flex align-items-center gap-2">
        <Icon size={18} /> {title}
      </h2>

      {children}
    </section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="row py-2 border-bottom mb-2 align-items-center">
      <div className="col-5 text-secondary small">{label}</div>
      <div className="col-7 fw-semibold small text-end">{value}</div>
    </div>
  );
}

export default function IncomingDetailUserPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const shipmentQuery = useShipmentTrackingQuery(id);

  const confirmReceiveMutation = useConfirmReceiveShipmentMutation({
    onSuccess: () => {
      shipmentQuery.refetch();
    },
  });

  const shipment = shipmentQuery.data?.data;

  const myRoute =
    shipment?.routes?.find((route) => route.recipient_user_id === user?.id) ||
    shipment?.routes?.[0] ||
    null;

  const isReceived = myRoute?.status === "RECEIVED";

  const canConfirmReceive =
    Boolean(myRoute?.id) &&
    !isReceived &&
    ["IN_TRANSIT", "PARTIAL_DELIVERED"].includes(shipment?.status);

  async function handleReceive() {
    if (!myRoute?.id) return;

    const isConfirmed = window.confirm("Apakah kamu yakin sudah menerima barang ini?");

    if (!isConfirmed) return;

    try {
      await confirmReceiveMutation.mutateAsync({
        routeId: myRoute.id,
        notes: "Barang diterima",
      });
    } catch (error) {
      alert(getApiErrorMessage(error, "Gagal mengkonfirmasi barang."));
    }
  }

  if (shipmentQuery.isLoading) {
    return (
      <UserLayout hideBottomNav>
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
          <Loader2 size={36} className="text-primary animate-spin" />
        </div>
      </UserLayout>
    );
  }

  if (shipmentQuery.isError || !shipment) {
    return (
      <UserLayout hideBottomNav>
        <div className="p-4 text-center mt-5">
          <h2 className="fs-5 fw-bold text-danger">Oops!</h2>
          <p className="text-secondary small">Gagal memuat detail penerimaan.</p>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm mt-3"
            onClick={() => navigate(-1)}
          >
            Kembali
          </button>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout hideBottomNav>
      <div className="min-vh-100 bg-light d-flex flex-column">
        <header className="d-flex align-items-center justify-content-between px-4 pt-4 pb-3 bg-white border-bottom sticky-top">
          <button
            type="button"
            className="btn btn-light rounded-circle p-2 border shadow-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
          </button>

          <h1 className="fs-5 fw-bold mb-0">Detail Penerimaan</h1>

          <div style={{ width: 36 }} />
        </header>

        <main
          className="flex-grow-1 px-3 py-4 d-flex flex-column gap-3 w-100 mx-auto"
          style={{ maxWidth: 800 }}
        >
          <section className="bg-white border rounded-4 p-4 shadow-sm position-relative overflow-hidden">
            <div className="position-absolute top-0 end-0 p-4 opacity-10">
              <Package size={80} />
            </div>

            <div className="d-flex flex-column position-relative z-1">
              <div className="mb-2">
                <PurpleBadge>{shipment.shipment_code}</PurpleBadge>
              </div>

              <h2 className="fs-4 fw-bold mb-2">{shipment.title}</h2>

              <p className="text-secondary small mb-3">
                {shipment.description || "Tidak ada deskripsi tambahan"}
              </p>

              <div className="d-flex flex-wrap align-items-center gap-3 mt-2 bg-light p-3 rounded-3 border">
                <div className="d-flex align-items-center gap-2">
                  <Box size={16} className="text-primary" />
                  <span className="fw-semibold small">{shipment.items?.length || 0} Barang</span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <UserRound size={16} className="text-primary" />
                  <span className="small">
                    Dari: <b>{shipment.creator?.fullname || "Admin"}</b>
                  </span>
                </div>
              </div>
            </div>
          </section>

          <SectionCard title="Informasi Penerimaan" icon={Info}>
            <InfoRow label="Ruangan Tujuan" value={myRoute?.location?.name || "-"} />

            <InfoRow
              label="Urutan Rute"
              value={`Ke-${myRoute?.route_order || "-"} dari ${shipment.routes?.length || 0}`}
            />

            <InfoRow
              label="Status Barang"
              value={
                isReceived ? (
                  <span className="text-success fw-bold">✓ Diterima</span>
                ) : (
                  <span className="text-warning fw-bold">⌛ Menunggu</span>
                )
              }
            />

            {isReceived && (
              <InfoRow label="Waktu Terima" value={formatDateTime(myRoute?.receive_at)} />
            )}
          </SectionCard>

          <SectionCard title="Daftar Barang Bawaan" icon={Box}>
            {shipment.items?.map((item) => (
              <div key={item.id} className="d-flex align-items-center gap-3 py-3 border-bottom">
                <div
                  className="rounded-4 bg-light border d-flex align-items-center justify-content-center"
                  style={{ width: 44, height: 44 }}
                >
                  <Box size={20} className="text-primary" />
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

          {myRoute?.notes && (
            <SectionCard title="Catatan Khusus Buat Kamu" icon={FileText}>
              <div className="alert alert-warning mb-0 small rounded-3 border-0">
                "{myRoute.notes}"
              </div>
            </SectionCard>
          )}

          <SectionCard title="Riwayat Tracking" icon={History}>
            {shipment.logs?.length > 0 ? (
              shipment.logs.map((log, index) => (
                <div key={log.id} className="d-flex gap-3">
                  <div className="d-flex flex-column align-items-center">
                    <span
                      className="rounded-circle bg-primary d-inline-block z-2"
                      style={{ width: 10, height: 10, margin: "4px" }}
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
                      {formatDateTime(log.createdAt)} - <b>{log.actor?.fullname || "-"}</b>
                    </div>

                    <div className="small fw-semibold">{log.description}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="small text-secondary">Belum ada riwayat tracking.</div>
            )}
          </SectionCard>
        </main>

        {canConfirmReceive && (
          <footer className="p-4 bg-white border-top shadow-lg sticky-bottom w-100">
            <div className="mx-auto" style={{ maxWidth: 800 }}>
              <MyButton
                onClick={handleReceive}
                disabled={confirmReceiveMutation.isPending}
                className="py-2 shadow-sm small"
              >
                {confirmReceiveMutation.isPending ? (
                  <>
                    <Loader2 size={16} className="me-2 animate-spin d-inline" /> Memproses...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} className="me-2 d-inline" /> Konfirmasi Terima Barang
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
