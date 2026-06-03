import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Circle,
  Loader2,
  MapPin,
  Package,
  Trash2,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import UserLayout from "@/layouts/UserLayout";

import { useShipmentTrackingQuery } from "@/hooks/queries/useShipmentQueries";
import { useCancelShipmentMutation } from "@/hooks/mutations/useShipmentMutations";
import { formatDateTime } from "@/lib/utils/date";
import { getApiErrorMessage } from "@/lib/utils/apiError";

function getProgressSteps(status) {
  if (status === "CANCELLED") {
    return [
      { label: "Pengajuan dibuat", isDone: true },
      { label: "Dibatalkan", isActive: true, isDone: false, isDanger: true },
    ];
  }

  return [
    { label: "Pengajuan dibuat", isActive: false, isDone: true },
    {
      label: "Driver ditugaskan",
      isActive: status === "DRIVER_ASSIGNED",
      isDone: ["IN_TRANSIT", "PARTIAL_DELIVERED", "COMPLETED"].includes(status),
    },
    {
      label: "Dalam proses pengiriman",
      isActive: ["IN_TRANSIT", "PARTIAL_DELIVERED"].includes(status),
      isDone: status === "COMPLETED",
    },
    { label: "Selesai", isActive: false, isDone: status === "COMPLETED" },
  ];
}

export default function ShipmentDetailUserPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const shipmentQuery = useShipmentTrackingQuery(id);
  const cancelMutation = useCancelShipmentMutation({
    onSuccess: () => {
      shipmentQuery.refetch();
    },
  });

  const shipment = shipmentQuery.data?.data;

  async function handleCancelShipment() {
    if (!shipment?.id) return;

    const reason = window.prompt("Tuliskan alasan pembatalan pengiriman:");

    if (!reason?.trim()) return;

    try {
      await cancelMutation.mutateAsync({
        id: shipment.id,
        reason: reason.trim(),
      });
    } catch (error) {
      alert(getApiErrorMessage(error, "Gagal membatalkan pengiriman."));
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
          <p className="text-secondary small">Gagal memuat detail pengiriman.</p>
          <button type="button" className="btn btn-outline-primary btn-sm mt-3" onClick={() => navigate(-1)}>
            Kembali
          </button>
        </div>
      </UserLayout>
    );
  }

  const steps = getProgressSteps(shipment.status);
  const canCancel = shipment.status === "PENDING";

  return (
    <UserLayout hideBottomNav>
      <div className="bg-light min-vh-100 d-flex flex-column">
        <header className="d-flex align-items-center justify-content-between px-4 pt-4 pb-3 bg-white border-bottom sticky-top">
          <button
            type="button"
            className="btn btn-light border shadow-sm rounded-circle p-2"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
          </button>

          <h1 className="fs-5 fw-bold mb-0">Detail Pengiriman</h1>

          <div style={{ width: 36 }} />
        </header>

        <main
          className="flex-grow-1 px-3 py-4 d-flex flex-column gap-3 w-100 mx-auto"
          style={{ maxWidth: 800 }}
        >
          <section className="bg-white border rounded-4 p-4 shadow-sm">
            <div className="d-flex justify-content-between mb-3 align-items-center">
              <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 border border-primary-subtle">
                {shipment.shipment_code}
              </span>

              <span
                className={`badge rounded-pill px-3 py-2 ${
                  shipment.status === "COMPLETED"
                    ? "bg-success-subtle text-success"
                    : shipment.status === "CANCELLED"
                      ? "bg-danger-subtle text-danger"
                      : "bg-warning-subtle text-warning-emphasis"
                }`}
              >
                {shipment.status?.replace("_", " ")}
              </span>
            </div>

            <h2 className="fs-4 fw-bold mb-2">{shipment.title}</h2>

            <p className="text-secondary small mb-4">
              {shipment.description || "Tidak ada deskripsi tambahan."}
            </p>

            <div className="row text-center border-top border-bottom py-3 mb-3 bg-light rounded-3">
              <div className="col border-end">
                <Package size={16} className="me-2 text-primary" />
                <span className="small fw-bold">{shipment.items?.length || 0} Barang</span>
              </div>

              <div className="col">
                <MapPin size={16} className="me-2 text-primary" />
                <span className="small fw-bold">{shipment.routes?.length || 0} Tujuan</span>
              </div>
            </div>

            <div className="small text-secondary mb-3 d-flex align-items-center">
              <CalendarDays size={14} className="me-2" /> Dibuat:
              <span className="fw-semibold ms-1 text-dark">{formatDateTime(shipment.createdAt)}</span>
            </div>

            {shipment.is_round_trip && (
              <div className="bg-primary-subtle text-primary border border-primary-subtle rounded-3 p-3 small fw-semibold">
                🔄 Pengiriman ini akan kembali ke pengirim setelah selesai.
              </div>
            )}
          </section>

          <section className="bg-white border rounded-4 p-4 shadow-sm">
            <h2 className="fs-6 fw-bold mb-4">Progress Pengiriman</h2>

            {steps.map((item, index) => (
              <div key={item.label} className="d-flex gap-3">
                <div className="d-flex flex-column align-items-center">
                  {item.isDone ? (
                    <CheckCircle2 size={20} className="text-success bg-white z-2" />
                  ) : item.isActive ? (
                    <span
                      className={`rounded-circle d-inline-block z-2 ${
                        item.isDanger ? "bg-danger" : "bg-primary"
                      }`}
                      style={{ width: 14, height: 14, margin: "3px" }}
                    />
                  ) : (
                    <Circle size={16} className="text-secondary bg-white z-2" style={{ margin: "2px" }} />
                  )}

                  {index < steps.length - 1 && (
                    <div
                      className={`flex-grow-1 ${item.isDone ? "bg-success" : "bg-secondary-subtle"}`}
                      style={{ width: 2, minHeight: 30, marginTop: "-4px", marginBottom: "-4px" }}
                    />
                  )}
                </div>

                <div className="pb-4 pt-1">
                  <div
                    className={`small fw-bold ${
                      item.isActive ? (item.isDanger ? "text-danger" : "text-primary") : "text-dark"
                    }`}
                  >
                    {item.label}
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white border rounded-4 p-4 shadow-sm">
            <h2 className="fs-6 fw-bold mb-3">Daftar Tujuan</h2>

            {shipment.routes?.map((route) => (
              <div key={route.id} className="d-flex align-items-start gap-3 py-3 border-bottom">
                <div
                  className={`rounded-circle d-flex align-items-center justify-content-center fw-bold small flex-shrink-0 ${
                    route.status === "RECEIVED" ? "bg-success text-white" : "bg-light text-secondary border"
                  }`}
                  style={{ width: 28, height: 28 }}
                >
                  {route.route_order}
                </div>

                <div className="flex-grow-1">
                  <div className="fw-bold small mb-1">{route.location?.name || "Lokasi"}</div>

                  <div className="small text-secondary mb-1">
                    Penerima: {route.recipient?.fullname || "-"}
                  </div>

                  {route.notes && (
                    <div className="small text-secondary fst-italic">"{route.notes}"</div>
                  )}
                </div>

                <div className="text-end">
                  <span
                    className={`badge rounded-pill ${
                      route.status === "RECEIVED"
                        ? "bg-success-subtle text-success"
                        : "bg-light text-secondary border"
                    }`}
                  >
                    {route.status || "PENDING"}
                  </span>

                  {route.receive_at && (
                    <div className="small text-secondary mt-1">{formatDateTime(route.receive_at)}</div>
                  )}
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white border rounded-4 p-4 shadow-sm">
            <h2 className="fs-6 fw-bold mb-3">Daftar Barang</h2>

            {shipment.items?.map((item) => (
              <div key={item.id} className="d-flex align-items-center gap-3 py-2 border-bottom">
                <div
                  className="rounded-4 bg-light border d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 44, height: 44 }}
                >
                  <Package size={20} className="text-primary" />
                </div>

                <div className="flex-grow-1">
                  <div className="fw-bold small mb-1">{item.item_name}</div>

                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="badge bg-light text-secondary border">{item.item_code}</span>
                    <span className="small text-secondary text-capitalize">{item.item_type}</span>
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white border rounded-4 p-4 shadow-sm mb-4">
            <h2 className="fs-6 fw-bold mb-4">Riwayat Aktivitas</h2>

            {shipment.logs?.length > 0 ? (
              shipment.logs.map((log, index) => (
                <div key={log.id} className="d-flex gap-3">
                  <div className="d-flex flex-column align-items-center">
                    <span
                      className="rounded-circle bg-secondary d-inline-block z-2"
                      style={{ width: 8, height: 8, margin: "5px" }}
                    />

                    {index < shipment.logs.length - 1 && (
                      <div
                        className="bg-secondary-subtle"
                        style={{ width: 2, minHeight: 30, marginTop: "-5px", marginBottom: "-5px" }}
                      />
                    )}
                  </div>

                  <div className="pb-3">
                    <div className="small text-secondary mb-1">
                      {formatDateTime(log.createdAt)} -{" "}
                      <span className="fw-medium text-dark">{log.actor?.fullname || "-"}</span>
                    </div>

                    <div className="small fw-semibold">{log.description}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="small text-secondary">Belum ada riwayat tercatat.</div>
            )}
          </section>

          {canCancel && (
            <div className="mt-2 text-center">
              <button
                type="button"
                className="btn btn-outline-danger w-100 rounded-3 py-2 fw-bold small bg-white"
                onClick={handleCancelShipment}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? (
                  <>
                    <Loader2 size={16} className="me-2 animate-spin" />
                    Membatalkan...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} className="me-2" />
                    Batalkan Pengiriman
                  </>
                )}
              </button>

              <p className="small text-secondary mt-2 mb-0">
                Pembatalan hanya dapat dilakukan sebelum barang di-assign ke driver.
              </p>
            </div>
          )}
        </main>
      </div>
    </UserLayout>
  );
}