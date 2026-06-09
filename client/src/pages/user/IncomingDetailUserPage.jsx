import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Box,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  ClipboardCheck,
  FileText,
  History,
  Info,
  Loader2,
  MapPin,
  Package,
  Route as RouteIcon,
  ShieldCheck,
  Truck,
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
  getItemStatusLabel,
  getRouteStatusLabel,
  getShipmentStatusLabel,
  getShipmentStatusVariant,
} from "@/lib/utils/shipmentMapper";

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function SectionCard({ title, icon: Icon, children, className = "" }) {
  return (
    <section className={`bg-white border rounded-4 p-3 p-lg-4 shadow-sm ${className}`}>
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

function StatusPill({ children, variant = "primary" }) {
  const map = {
    primary: "bg-primary-subtle text-primary border-primary-subtle",
    warning: "bg-warning-subtle text-warning-emphasis border-warning-subtle",
    success: "bg-success-subtle text-success border-success-subtle",
    danger: "bg-danger-subtle text-danger border-danger-subtle",
    secondary: "bg-secondary-subtle text-secondary border-secondary-subtle",
  };

  return <span className={`badge rounded-pill px-3 py-2 border ${map[variant]}`}>{children}</span>;
}

function getStatusBadgeVariant({ shipmentStatus, routeStatus, recipientStatus }) {
  if (recipientStatus === "RECEIVED" || routeStatus === "COMPLETED") return "success";
  if (routeStatus === "DELIVERED") return "primary";

  return getShipmentStatusVariant(shipmentStatus);
}

function findRouteById(shipment, routeId) {
  return asArray(shipment?.routes).find((route) => String(route?.id) === String(routeId)) || null;
}

function findRecipientById(route, recipientId) {
  return (
    asArray(route?.recipients).find((recipient) => String(recipient?.id) === String(recipientId)) ||
    null
  );
}

function findItemRouteForRoute(item, routeId) {
  return (
    asArray(item?.itemRoutes).find(
      (itemRoute) => String(itemRoute?.route_id) === String(routeId),
    ) ||
    asArray(item?.itemRoutes)[0] ||
    null
  );
}

function isItemDeliveredForRecipient(item, routeId) {
  const itemRoute = findItemRouteForRoute(item, routeId);

  return (
    ["DELIVERED", "RECEIVED"].includes(item?.status) ||
    ["DELIVERED", "RECEIVED", "SCANNED_DELIVERY"].includes(itemRoute?.status) ||
    itemRoute?.is_scanned_delivery
  );
}

function buildTrackingEvents({ shipment, route, recipient, items }) {
  const logs = asArray(shipment?.logs).map((log) => ({
    id: log.id,
    title: log.action || "Update Pengiriman",
    description: log.description || "-",
    time: log.createdAt,
    actor: log.actor?.fullname || "-",
    type: "log",
  }));

  if (logs.length > 0) return logs;

  const fallbackEvents = [
    {
      id: "created",
      title: "Pengiriman Dibuat",
      description: "Resi pengiriman berhasil dibuat.",
      time: shipment?.createdAt,
      actor: shipment?.creator?.fullname || "-",
    },
  ];

  if (route?.status === "DELIVERED" || route?.status === "COMPLETED") {
    fallbackEvents.push({
      id: "route-delivered",
      title: "Barang Diantar Driver",
      description: `${items.length} barang sudah sampai di lokasi tujuan.`,
      time: route?.receive_at || route?.updatedAt,
      actor: "Driver",
    });
  }

  if (recipient?.status === "RECEIVED") {
    fallbackEvents.push({
      id: "recipient-received",
      title: "Penerimaan Dikonfirmasi",
      description: `${recipient?.name || "Penerima"} sudah mengonfirmasi barang diterima.`,
      time: recipient?.received_at || route?.receive_at || recipient?.updatedAt,
      actor: recipient?.name || "-",
    });
  }

  return fallbackEvents.filter((event) => event.time || event.title);
}

function getItemTypeLabel(type) {
  if (type === "DOCUMENT") return "Dokumen";
  if (type === "PACKAGE") return "Paket";

  return type || "-";
}

function ReceiveActionPanel({
  isReceived,
  isReadyToConfirm,
  confirmReceiveMutation,
  receiveNotes,
  setReceiveNotes,
  onReceive,
}) {
  return (
    <SectionCard title="Aksi Penerimaan" icon={ShieldCheck}>
      {isReceived ? (
        <div className="alert alert-success rounded-4 mb-0 small">
          <div className="fw-bold mb-1">Barang sudah kamu konfirmasi.</div>
          Status penerimaan telah berubah menjadi diterima.
        </div>
      ) : isReadyToConfirm ? (
        <div className="d-grid gap-3">
          <div className="alert alert-primary rounded-4 mb-0 small">
            Barang sudah ditandai driver sebagai diantar. Pastikan fisik barang sesuai sebelum
            menekan tombol konfirmasi.
          </div>

          <div>
            <label htmlFor="receiveNotes" className="form-label small fw-semibold">
              Catatan penerimaan <span className="text-secondary fw-normal">(opsional)</span>
            </label>
            <textarea
              id="receiveNotes"
              className="form-control rounded-4"
              rows={3}
              value={receiveNotes}
              onChange={(event) => setReceiveNotes(event.target.value)}
              maxLength={500}
              placeholder="Contoh: diterima oleh security / diterima langsung oleh saya"
            />
          </div>

          <MyButton
            onClick={onReceive}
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
      ) : (
        <div className="alert alert-warning rounded-4 mb-0 small">
          Tombol konfirmasi akan aktif setelah driver menyelesaikan delivery ke lokasi kamu.
        </div>
      )}
    </SectionCard>
  );
}

export default function IncomingDetailUserPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [receiveNotes, setReceiveNotes] = useState("");

  const incomingDetailQuery = useIncomingShipmentDetailQuery(id);

  const confirmReceiveMutation = useConfirmReceiveShipmentMutation({
    onSuccess: () => {
      setReceiveNotes("");
      incomingDetailQuery.refetch();
    },
  });

  const incoming = incomingDetailQuery.data?.data;
  const fullShipment = incoming?.fullShipment || incoming?.route?.shipment || null;
  const route =
    findRouteById(fullShipment, incoming?.route_id || incoming?.route?.id) ||
    incoming?.route ||
    null;
  const recipient = findRecipientById(route, incoming?.id) || incoming || null;
  const shipment = fullShipment || route?.shipment || null;
  const items = asArray(recipient?.items || incoming?.items);
  const trackingEvents = useMemo(
    () => buildTrackingEvents({ shipment, route, recipient, items }),
    [shipment, route, recipient, items],
  );

  const isReceived = recipient?.status === "RECEIVED" || Boolean(recipient?.received_at);
  const allItemsDelivered =
    items.length > 0 && items.every((item) => isItemDeliveredForRecipient(item, route?.id));
  const isReadyToConfirm = route?.status === "DELIVERED" && !isReceived && allItemsDelivered;
  const statusVariant = getStatusBadgeVariant({
    shipmentStatus: shipment?.status,
    routeStatus: route?.status,
    recipientStatus: recipient?.status,
  });

  async function handleReceive() {
    if (!recipient?.id) return;

    const isConfirmed = window.confirm("Apakah kamu yakin sudah menerima semua barang ini?");

    if (!isConfirmed) return;

    try {
      await confirmReceiveMutation.mutateAsync({
        recipientId: recipient.id,
        notes: receiveNotes.trim() || null,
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
      <div className="min-vh-100 bg-light">
        <header className="bg-white border-bottom sticky-top">
          <div className="px-3 px-lg-4 py-3 d-flex align-items-center justify-content-between">
            <button
              type="button"
              className="btn btn-light rounded-circle p-2 border shadow-sm"
              onClick={() => navigate(-1)}
              aria-label="Kembali"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="text-center">
              <div className="small text-secondary d-none d-sm-block">Detail Penerimaan</div>
              <h1 className="fs-5 fw-bold mb-0">{shipment.shipment_code}</h1>
            </div>

            <div style={{ width: 38 }} />
          </div>
        </header>

        <main className="px-3 px-lg-4 py-4 w-100 mx-auto" style={{ maxWidth: 1240 }}>
          <div className="row g-4 align-items-start">
            <div className="col-12 col-xl-8 d-flex flex-column gap-3">
              <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm position-relative overflow-hidden">
                <div className="position-absolute top-0 end-0 p-4 opacity-10">
                  <Package size={96} />
                </div>

                <div className="position-relative z-1">
                  <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-3">
                    <StatusPill variant="primary">{shipment.shipment_code}</StatusPill>

                    <StatusPill variant={statusVariant}>
                      {isReceived
                        ? "Diterima"
                        : route?.status === "DELIVERED"
                          ? "Siap Diterima"
                          : getShipmentStatusLabel(shipment.status)}
                    </StatusPill>
                  </div>

                  <h2 className="fs-3 fw-bold mb-2 header-font">{shipment.title}</h2>

                  <p className="text-secondary mb-3">
                    {shipment.description || "Tidak ada deskripsi tambahan"}
                  </p>

                  <div className="row row-cols-1 row-cols-md-3 g-2">
                    <div className="col">
                      <div className="bg-light p-3 rounded-4 border h-100">
                        <div className="d-flex align-items-center gap-2 text-primary mb-1">
                          <Box size={16} />
                          <span className="small fw-semibold">Barang</span>
                        </div>
                        <div className="fw-bold">{items.length} item</div>
                      </div>
                    </div>

                    <div className="col">
                      <div className="bg-light p-3 rounded-4 border h-100">
                        <div className="d-flex align-items-center gap-2 text-primary mb-1">
                          <UserRound size={16} />
                          <span className="small fw-semibold">Pengirim</span>
                        </div>
                        <div className="fw-bold text-truncate">
                          {shipment.creator?.fullname || "-"}
                        </div>
                      </div>
                    </div>

                    <div className="col">
                      <div className="bg-light p-3 rounded-4 border h-100">
                        <div className="d-flex align-items-center gap-2 text-primary mb-1">
                          <CalendarDays size={16} />
                          <span className="small fw-semibold">Dibuat</span>
                        </div>
                        <div className="fw-bold small">{formatDateTime(shipment.createdAt)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <SectionCard title="Daftar Barang untuk Kamu" icon={Box}>
                {items.length > 0 ? (
                  <div className="d-grid gap-3">
                    {items.map((item) => {
                      const itemRoute = findItemRouteForRoute(item, route?.id);
                      const itemReady = isItemDeliveredForRecipient(item, route?.id);

                      return (
                        <article key={item.id} className="border rounded-4 p-3 bg-light">
                          <div className="d-flex align-items-start gap-3">
                            <div
                              className="rounded-4 bg-white border d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{ width: 48, height: 48 }}
                            >
                              <Box size={20} className="text-primary" />
                            </div>

                            <div className="flex-grow-1" style={{ minWidth: 0 }}>
                              <div className="d-flex justify-content-between gap-2 flex-wrap mb-1">
                                <div className="fw-bold">{item.item_name}</div>
                                <StatusPill variant={itemReady ? "success" : "warning"}>
                                  {getItemStatusLabel(item.status)}
                                </StatusPill>
                              </div>

                              <div className="small text-secondary mb-2">
                                {item.description || "Tidak ada deskripsi barang"}
                              </div>

                              <div className="d-flex gap-2 flex-wrap align-items-center small">
                                <span className="badge bg-white text-secondary border">
                                  {item.item_code}
                                </span>
                                <span className="badge bg-white text-secondary border">
                                  {getItemTypeLabel(item.item_type)}
                                </span>
                                {item.is_round_trip && (
                                  <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                                    Round Trip
                                  </span>
                                )}
                              </div>

                              <div className="row row-cols-1 row-cols-md-2 g-2 mt-2 small text-secondary">
                                <div className="col">
                                  Pickup:{" "}
                                  <b>
                                    {itemRoute?.is_scanned_pickup
                                      ? formatDateTime(itemRoute?.pickup_scanned_at)
                                      : "Belum discan"}
                                  </b>
                                </div>
                                <div className="col">
                                  Delivery:{" "}
                                  <b>
                                    {itemRoute?.is_scanned_delivery
                                      ? formatDateTime(itemRoute?.delivery_scanned_at)
                                      : "Belum discan"}
                                  </b>
                                </div>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="small text-secondary">Belum ada barang tercatat.</div>
                )}
              </SectionCard>

              {recipient?.notes && (
                <SectionCard title="Catatan Khusus Buat Kamu" icon={FileText}>
                  <div className="alert alert-warning mb-0 small rounded-3 border-0">
                    &quot;{recipient.notes}&quot;
                  </div>
                </SectionCard>
              )}

              <SectionCard title="Riwayat Tracking" icon={History}>
                {trackingEvents.length > 0 ? (
                  <div className="d-flex flex-column">
                    {trackingEvents.map((event, index) => (
                      <div key={event.id || `${event.title}-${index}`} className="d-flex gap-3">
                        <div className="d-flex flex-column align-items-center">
                          <span
                            className={`rounded-circle d-inline-flex align-items-center justify-content-center z-2 ${
                              index === trackingEvents.length - 1
                                ? "bg-primary"
                                : "bg-primary-subtle"
                            }`}
                            style={{ width: 18, height: 18, marginTop: 3 }}
                          >
                            {index === trackingEvents.length - 1 && (
                              <CircleDot size={10} className="text-white" />
                            )}
                          </span>

                          {index < trackingEvents.length - 1 && (
                            <div
                              className="bg-primary-subtle"
                              style={{
                                width: 2,
                                minHeight: 46,
                                marginTop: 2,
                                marginBottom: 2,
                              }}
                            />
                          )}
                        </div>

                        <div className="pb-3 pt-0 flex-grow-1" style={{ minWidth: 0 }}>
                          <div className="small text-secondary mb-1">
                            {formatDateTime(event.time)} • <b>{event.actor || "-"}</b>
                          </div>

                          <div className="fw-bold small">{event.title}</div>
                          <div className="small text-secondary">{event.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="small text-secondary">Belum ada riwayat tracking.</div>
                )}
              </SectionCard>
            </div>

            <aside className="col-12 col-xl-4">
              <div className="d-flex flex-column gap-3 position-sticky" style={{ top: 88 }}>
                <SectionCard title="Informasi Penerimaan" icon={Info}>
                  <InfoRow label="Penerima" value={recipient?.name || "-"} />
                  <InfoRow label="Lokasi Tujuan" value={route?.location?.name || "-"} />
                  <InfoRow label="Alamat" value={route?.location?.address || "-"} />
                  <InfoRow
                    label="Urutan Rute"
                    value={`Ke-${route?.route_order || "-"} dari ${asArray(shipment.routes).length || 1}`}
                  />
                  <InfoRow label="Status Rute" value={getRouteStatusLabel(route?.status)} />
                  <InfoRow
                    label="Status Shipment"
                    value={getShipmentStatusLabel(shipment.status)}
                  />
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
                      value={formatDateTime(recipient?.received_at || route?.receive_at)}
                    />
                  )}
                </SectionCard>

                <SectionCard title="Progress Delivery" icon={RouteIcon}>
                  <div className="d-grid gap-3 small">
                    <div className="d-flex align-items-center gap-3">
                      <span
                        className="rounded-circle bg-success text-white d-inline-flex align-items-center justify-content-center"
                        style={{ width: 28, height: 28 }}
                      >
                        <ClipboardCheck size={15} />
                      </span>
                      <div>
                        <div className="fw-bold">Resi dibuat</div>
                        <div className="text-secondary">{formatDateTime(shipment.createdAt)}</div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                      <span
                        className={`rounded-circle text-white d-inline-flex align-items-center justify-content-center ${route?.status === "DELIVERED" || isReceived ? "bg-success" : "bg-secondary"}`}
                        style={{ width: 28, height: 28 }}
                      >
                        <Truck size={15} />
                      </span>
                      <div>
                        <div className="fw-bold">Driver mengantar barang</div>
                        <div className="text-secondary">
                          {route?.status === "DELIVERED" || isReceived
                            ? "Sudah di lokasi tujuan"
                            : "Belum selesai delivery"}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                      <span
                        className={`rounded-circle text-white d-inline-flex align-items-center justify-content-center ${isReceived ? "bg-success" : "bg-secondary"}`}
                        style={{ width: 28, height: 28 }}
                      >
                        <CheckCircle2 size={15} />
                      </span>
                      <div>
                        <div className="fw-bold">Penerima konfirmasi</div>
                        <div className="text-secondary">
                          {isReceived
                            ? formatDateTime(recipient?.received_at)
                            : "Menunggu konfirmasi kamu"}
                        </div>
                      </div>
                    </div>
                  </div>
                </SectionCard>

                <ReceiveActionPanel
                  isReceived={isReceived}
                  isReadyToConfirm={isReadyToConfirm}
                  confirmReceiveMutation={confirmReceiveMutation}
                  receiveNotes={receiveNotes}
                  setReceiveNotes={setReceiveNotes}
                  onReceive={handleReceive}
                />

                <SectionCard title="Lokasi" icon={MapPin}>
                  <div className="small text-secondary mb-1">{route?.location?.name || "-"}</div>
                  <div className="fw-semibold">{route?.location?.address || "-"}</div>
                </SectionCard>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </UserLayout>
  );
}
