import {
  ArrowLeft,
  Box,
  CalendarDays,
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

import { useConfirmReceiveShipmentMutation } from "@/hooks/mutations/useShipmentMutations";
import { useIncomingShipmentDetailQuery } from "@/hooks/queries/useShipmentQueries";

import { getApiErrorMessage } from "@/lib/utils/apiError";
import { formatDateTime } from "@/lib/utils/date";
import {
  getRouteStatusLabel,
  getShipmentStatusLabel,
  getShipmentStatusVariant,
} from "@/lib/utils/shipmentMapper";

function SectionCard({ title, icon: Icon, children }) {
  return (
    <section className="bg-white border rounded-4 p-4 shadow-sm">
      <div className="d-flex align-items-center gap-2 mb-3">
        <Icon size={18} className="text-primary" />
        <h2 className="fs-6 fw-bold mb-0">{title}</h2>
      </div>

      {children}
    </section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="d-flex justify-content-between gap-3 py-2 border-bottom small">
      <div className="text-secondary">{label}</div>
      <div className="fw-semibold text-end">{value}</div>
    </div>
  );
}

function getStatusBadgeClass(status, routeStatus) {
  const variant = routeStatus === "RECEIVED" ? "success" : getShipmentStatusVariant(status);

  const map = {
    primary: "bg-primary-subtle text-primary border-primary-subtle",
    warning: "bg-warning-subtle text-warning-emphasis border-warning-subtle",
    success: "bg-success-subtle text-success border-success-subtle",
    danger: "bg-danger-subtle text-danger border-danger-subtle",
  };

  return map[variant] || "bg-secondary-subtle text-secondary border-secondary-subtle";
}

export default function IncomingDetailUserPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const incomingDetailQuery = useIncomingShipmentDetailQuery(id);

  const confirmReceiveMutation = useConfirmReceiveShipmentMutation({
    onSuccess: () => {
      incomingDetailQuery.refetch();
    },
  });

  const incoming = incomingDetailQuery.data?.data;
  const route = incoming?.route || null;
  const shipment = route?.shipment || null;
  const items = Array.isArray(incoming?.items) ? incoming.items : [];
  const isReceived = incoming?.status === "RECEIVED" || Boolean(incoming?.received_at);
  const isReadyToConfirm = route?.status === "DELIVERED" && !isReceived;

  async function handleReceive() {
    if (!route?.id) return;

    const isConfirmed = window.confirm("Apakah kamu yakin sudah menerima barang ini?");

    if (!isConfirmed) return;

    try {
      await confirmReceiveMutation.mutateAsync({
        routeId: route.id,
        notes: "Barang diterima",
      });
    } catch (error) {
      alert(getApiErrorMessage(error, "Gagal mengkonfirmasi barang."));
    }
  }

  if (incomingDetailQuery.isLoading) {
    return (
      <UserLayout hideBottomNav>
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
          <Loader2 size={36} className="text-primary animate-spin" />
        </div>
      </UserLayout>
    );
  }

  if (incomingDetailQuery.isError || !incoming || !shipment) {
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
            aria-label="Kembali"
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
              <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2">
                <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 border border-primary-subtle">
                  {shipment.shipment_code}
                </span>

                <span
                  className={`badge rounded-pill px-3 py-2 border ${getStatusBadgeClass(shipment.status, route?.status)}`}
                >
                  {isReceived
                    ? "Diterima"
                    : route?.status === "DELIVERED"
                      ? "Siap Diterima"
                      : getShipmentStatusLabel(shipment.status)}
                </span>
              </div>

              <h2 className="fs-4 fw-bold mb-2">{shipment.title}</h2>

              <p className="text-secondary small mb-3">
                {shipment.description || "Tidak ada deskripsi tambahan"}
              </p>

              <div className="d-flex flex-wrap align-items-center gap-3 mt-2 bg-light p-3 rounded-3 border">
                <div className="d-flex align-items-center gap-2">
                  <Box size={16} className="text-primary" />
                  <span className="fw-semibold small">{items.length} Barang</span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <UserRound size={16} className="text-primary" />
                  <span className="small">
                    Dari: <b>{shipment.creator?.fullname || "-"}</b>
                  </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <CalendarDays size={16} className="text-primary" />
                  <span className="small">{formatDateTime(shipment.createdAt)}</span>
                </div>
              </div>
            </div>
          </section>

          <SectionCard title="Informasi Penerimaan" icon={Info}>
            <InfoRow label="Penerima" value={incoming?.name || "-"} />
            <InfoRow label="Lokasi Tujuan" value={route?.location?.name || "-"} />
            <InfoRow label="Alamat" value={route?.location?.address || "-"} />
            <InfoRow
              label="Urutan Rute"
              value={`Ke-${route?.route_order || "-"} dari ${shipment.routes?.length || 1}`}
            />
            <InfoRow label="Status Rute" value={getRouteStatusLabel(route?.status)} />
            <InfoRow
              label="Status Penerimaan"
              value={
                isReceived ? (
                  <span className="text-success fw-bold">✓ Diterima</span>
                ) : route?.status === "DELIVERED" ? (
                  <span className="text-primary fw-bold">Siap dikonfirmasi</span>
                ) : (
                  <span className="text-warning fw-bold">⌛ Menunggu</span>
                )
              }
            />

            {isReceived && (
              <InfoRow
                label="Waktu Terima"
                value={formatDateTime(incoming?.received_at || route?.receive_at)}
              />
            )}
          </SectionCard>

          <SectionCard title="Daftar Barang Bawaan" icon={Box}>
            {items.length > 0 ? (
              items.map((item) => (
                <div key={item.id} className="d-flex align-items-start gap-3 py-3 border-bottom">
                  <div
                    className="rounded-4 bg-light border d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 44, height: 44 }}
                  >
                    <Box size={20} className="text-primary" />
                  </div>

                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="fw-bold small mb-1">{item.item_name}</div>
                    <div className="small text-secondary mb-1">{item.description || "-"}</div>
                    <div className="d-flex gap-2 flex-wrap align-items-center">
                      <span className="badge bg-light text-secondary border">{item.item_code}</span>
                      <span className="small text-secondary text-capitalize">{item.item_type}</span>
                      <span className="badge bg-primary-subtle text-primary border border-primary-subtle">
                        {item.status || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="small text-secondary">Belum ada barang tercatat.</div>
            )}
          </SectionCard>

          {incoming?.notes && (
            <SectionCard title="Catatan Khusus Buat Kamu" icon={FileText}>
              <div className="alert alert-warning mb-0 small rounded-3 border-0">
                &quot;{incoming.notes}&quot;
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

        {isReadyToConfirm && (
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
