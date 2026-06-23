import {
  ArrowLeft,
  Box,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  MapPin,
  Package,
  PackageCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";

const DUMMY_TRACKING_DETAIL = {
  shipment: {
    id: "c14f8fb6-5e24-430a-9cf3-f72345ac58d7",
    code: "SHP-20260617-001",
    status: "cancelled",
  },
  timeline: [
    {
      id: "5f0ca0a0-217f-403c-ac37-52c7802275e8",
      event_type: "created",
      shipment_status: "pending",
      notes: "Shipment dibuat",
      metadata: {
        is_round_trip: false,
        shipment_code: "SHP-20260617-001",
      },
      created_at: "2026-06-17T07:32:58.000Z",
      location: {
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
      },
      fromLocation: null,
      toLocation: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      box: null,
      driverTrip: null,
      actor: {
        name: "Budi Santoso Akundummy",
        role: "user",
        position: "Staff",
      },
    },
    {
      id: "d45067b7-6862-4812-84f1-6c3dfd106fa4",
      event_type: "added_to_box",
      shipment_status: "ready_for_pickup",
      notes: "Shipment dimasukkan ke box BOX-FAC-STL-20260617",
      metadata: {
        box_code: "BOX-FAC-STL-20260617",
        scan_type: "pic_scan",
        is_re_added: false,
        shipment_code: "SHP-20260617-001",
      },
      created_at: "2026-06-17T08:48:01.000Z",
      location: {
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
      },
      fromLocation: null,
      toLocation: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      box: {
        code: "BOX-FAC-STL-20260617",
        status: "completed",
        notes: "Box pengiriman pagi pabrik sentul",
      },
      driverTrip: null,
      actor: {
        name: "Ali Santoso Akundummy",
        role: "pic",
        position: "Staff",
      },
    },
    {
      id: "aafb034e-356f-4824-b003-88c79928030f",
      event_type: "box_locked",
      shipment_status: "ready_for_pickup",
      notes: "Box BOX-FAC-STL-20260617 dikunci dan siap pickup",
      metadata: {
        box_code: "BOX-FAC-STL-20260617",
        active_shipments_count: 1,
      },
      created_at: "2026-06-17T08:50:15.000Z",
      location: {
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
      },
      fromLocation: null,
      toLocation: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      box: {
        code: "BOX-FAC-STL-20260617",
        status: "completed",
        notes: "Box pengiriman pagi pabrik sentul",
      },
      driverTrip: null,
      actor: {
        name: "Ali Santoso Akundummy",
        role: "pic",
        position: "Staff",
      },
    },
    {
      id: "731652c0-1edb-44e1-b140-9f212dfcb380",
      event_type: "departed",
      shipment_status: "in_transit",
      notes: "Driver berangkat membawa box BOX-FAC-STL-20260617",
      metadata: {
        box_code: "BOX-FAC-STL-20260617",
        shipment_code: "SHP-20260617-001",
        driver_trip_code: "TRIP-20260617-001",
      },
      created_at: "2026-06-17T15:31:30.000Z",
      location: {
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
      },
      fromLocation: {
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
      },
      toLocation: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      box: {
        code: "BOX-FAC-STL-20260617",
        status: "completed",
        notes: "Box pengiriman pagi pabrik sentul",
      },
      driverTrip: {
        code: "TRIP-20260617-001",
        status: "completed",
        notes: "Trip pagi",
      },
      actor: {
        name: "Edo Santoso Akundummy",
        role: "driver",
        position: "Driver",
      },
    },
    {
      id: "fefb0254-a067-436b-80f9-00f728103584",
      event_type: "arrived_at_destination",
      shipment_status: "at_location",
      notes: "Driver sampai di lokasi tujuan/transit dengan box BOX-FAC-STL-20260617",
      metadata: {
        box_code: "BOX-FAC-STL-20260617",
        shipment_code: "SHP-20260617-001",
        driver_trip_code: "TRIP-20260617-001",
        is_final_destination: true,
      },
      created_at: "2026-06-17T15:33:51.000Z",
      location: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      fromLocation: {
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
      },
      toLocation: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      box: {
        code: "BOX-FAC-STL-20260617",
        status: "completed",
        notes: "Box pengiriman pagi pabrik sentul",
      },
      driverTrip: {
        code: "TRIP-20260617-001",
        status: "completed",
        notes: "Trip pagi",
      },
      actor: {
        name: "Edo Santoso Akundummy",
        role: "driver",
        position: "Driver",
      },
    },
    {
      id: "28f988f2-5b4e-4a23-9d39-53dbe706f2a1",
      event_type: "scanned_by_pic_at_location",
      shipment_status: "at_location",
      notes: "Shipment dikeluarkan dari box BOX-FAC-STL-20260617",
      metadata: {
        box_code: "BOX-FAC-STL-20260617",
        unload_all: true,
        shipment_code: "SHP-20260617-001",
        driver_trip_code: "TRIP-20260617-001",
        is_final_destination: true,
      },
      created_at: "2026-06-17T15:37:54.000Z",
      location: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      fromLocation: {
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
      },
      toLocation: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      box: {
        code: "BOX-FAC-STL-20260617",
        status: "completed",
        notes: "Box pengiriman pagi pabrik sentul",
      },
      driverTrip: {
        code: "TRIP-20260617-001",
        status: "completed",
        notes: "Trip pagi",
      },
      actor: {
        name: "Edo Santoso Akundummy",
        role: "driver",
        position: "Driver",
      },
    },
    {
      id: "31337960-fead-4bcf-8a56-03ac72749648",
      event_type: "cancelled",
      shipment_status: "cancelled",
      notes: "ganti berkas",
      metadata: {
        reason: "ganti berkas",
        previous_status: "at_location",
        removed_from_box: false,
      },
      created_at: "2026-06-17T16:07:38.000Z",
      location: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      fromLocation: null,
      toLocation: {
        name: "GRAND WIJAYA",
        code: "OFC-GWJ",
        type: "office",
      },
      box: null,
      driverTrip: null,
      actor: {
        name: "Budi Santoso Akundummy",
        role: "user",
        position: "Staff",
      },
    },
  ],
};

function getStatusMeta(status) {
  const map = {
    pending: {
      label: "Menunggu Diproses",
      variant: "pending",
      icon: Clock3,
    },
    ready_for_pickup: {
      label: "Siap Diambil",
      variant: "pending",
      icon: Box,
    },
    in_transit: {
      label: "Dalam Perjalanan",
      variant: "transit",
      icon: Truck,
    },
    at_location: {
      label: "Sudah Tiba",
      variant: "transit",
      icon: MapPin,
    },
    completed: {
      label: "Selesai",
      variant: "done",
      icon: CheckCircle2,
    },
    cancelled: {
      label: "Dibatalkan",
      variant: "urgent",
      icon: XCircle,
    },
  };

  return map[status] || map.pending;
}

function getEventMeta(eventType) {
  const map = {
    created: {
      label: "Shipment Dibuat",
      icon: Package,
      variant: "pending",
    },
    added_to_box: {
      label: "Masuk Box",
      icon: Box,
      variant: "pending",
    },
    box_locked: {
      label: "Box Dikunci",
      icon: LockKeyhole,
      variant: "pending",
    },
    departed: {
      label: "Driver Berangkat",
      icon: Truck,
      variant: "transit",
    },
    arrived_at_destination: {
      label: "Tiba di Tujuan",
      icon: MapPin,
      variant: "transit",
    },
    scanned_by_pic_at_location: {
      label: "Dikeluarkan dari Box",
      icon: PackageCheck,
      variant: "done",
    },
    completed: {
      label: "Shipment Selesai",
      icon: CheckCircle2,
      variant: "done",
    },
    cancelled: {
      label: "Shipment Dibatalkan",
      icon: XCircle,
      variant: "urgent",
    },
  };

  return map[eventType] || map.created;
}

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getLatestValue(timeline, key) {
  const found = [...timeline].reverse().find((item) => item?.[key]);
  return found?.[key] || null;
}

function getReadableRole(role) {
  const map = {
    user: "User",
    pic: "PIC",
    driver: "Driver",
    super_admin: "Admin",
  };

  return map[role] || role || "-";
}

function SoftCard({ children, className = "", style }) {
  return (
    <div
      className={`kpi-card ${className}`}
      style={{
        padding: "1.15rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        boxShadow: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="d-flex align-items-start gap-2 mb-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={17} strokeWidth={2.1} />
      </div>

      <div>
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          {title}
        </h2>

        {description && (
          <p
            className="body-font mb-0"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.62,
              fontSize: "0.8rem",
            }}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="tracking-row">
      <div className="tracking-code mb-1">{label}</div>
      <div
        className="body-font"
        style={{
          color: "var(--airmail-ink)",
          fontSize: "0.84rem",
        }}
      >
        {value || "-"}
      </div>
    </div>
  );
}

function MiniInfo({ label, value }) {
  return (
    <div
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 8,
        padding: "0.75rem",
        backgroundColor: "#fff",
      }}
    >
      <div className="tracking-code mb-1">{label}</div>
      <div
        className="body-font fw-semibold"
        style={{
          color: "var(--airmail-ink)",
          fontSize: "0.8rem",
        }}
      >
        {value || "-"}
      </div>
    </div>
  );
}

function TimelineEvent({ item, isLast }) {
  const eventMeta = getEventMeta(item.event_type);
  const statusMeta = getStatusMeta(item.shipment_status);
  const Icon = eventMeta.icon;

  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center flex-shrink-0" style={{ width: 30 }}>
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            backgroundColor:
              eventMeta.variant === "urgent" ? "rgba(200, 72, 42, 0.12)" : "var(--airmail-pale)",
            color: eventMeta.variant === "urgent" ? "#c8482a" : "var(--airmail-mid)",
            border: "1px solid var(--airmail-pale)",
          }}
        >
          <Icon size={15} />
        </div>

        {!isLast && (
          <div
            style={{
              width: 2,
              flex: 1,
              minHeight: 86,
              backgroundColor: "var(--airmail-pale)",
              marginTop: 7,
            }}
          />
        )}
      </div>

      <div className="flex-grow-1 pb-4" style={{ minWidth: 0 }}>
        <div
          className="tracking-row"
          style={{
            borderRadius: 8,
            padding: "0.95rem",
            backgroundColor: eventMeta.variant === "urgent" ? "rgba(200, 72, 42, 0.04)" : "#fff",
          }}
        >
          <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
            <div>
              <div className="tracking-code mb-1">{eventMeta.label}</div>

              <h3
                className="header-font fw-bold mb-1"
                style={{
                  color: "var(--airmail-ink)",
                  fontSize: "0.95rem",
                }}
              >
                {item.notes}
              </h3>

              <div
                className="body-font"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.58,
                  fontSize: "0.76rem",
                }}
              >
                {formatDate(item.created_at)}
              </div>
            </div>

            <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
              {statusMeta.label}
            </span>
          </div>

          <div className="row g-2 mt-2">
            <div className="col-12 col-md-6">
              <MiniInfo label="LOKASI" value={item.location?.name} />
            </div>

            <div className="col-12 col-md-6">
              <MiniInfo
                label="AKTOR"
                value={
                  item.actor?.name
                    ? `${item.actor.name} · ${getReadableRole(item.actor.role)}`
                    : "-"
                }
              />
            </div>

            {item.box?.code && (
              <div className="col-12 col-md-6">
                <MiniInfo label="BOX" value={item.box.code} />
              </div>
            )}

            {item.driverTrip?.code && (
              <div className="col-12 col-md-6">
                <MiniInfo label="TRIP" value={item.driverTrip.code} />
              </div>
            )}

            {item.fromLocation?.name && item.toLocation?.name && (
              <div className="col-12">
                <MiniInfo
                  label="RUTE EVENT"
                  value={`${item.fromLocation.name} → ${item.toLocation.name}`}
                />
              </div>
            )}

            {item.metadata?.reason && (
              <div className="col-12">
                <MiniInfo label="ALASAN" value={item.metadata.reason} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TrackingStep({ icon: Icon, title, description, isDone, isActive, isCancelled, isLast }) {
  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center flex-shrink-0" style={{ width: 26 }}>
        <div
          className="d-flex align-items-center justify-content-center"
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            backgroundColor: isCancelled
              ? "rgba(200, 72, 42, 0.12)"
              : isDone || isActive
                ? "var(--airmail-mid)"
                : "#fff",
            color: isCancelled
              ? "#c8482a"
              : isDone || isActive
                ? "var(--airmail-white)"
                : "var(--airmail-ink)",
            border: isDone || isActive || isCancelled ? "none" : "1px solid var(--airmail-pale)",
            opacity: isDone || isActive || isCancelled ? 1 : 0.5,
          }}
        >
          <Icon size={13} />
        </div>

        {!isLast && (
          <div
            style={{
              width: 2,
              flex: 1,
              minHeight: 44,
              backgroundColor: isDone || isActive ? "var(--airmail-mid)" : "var(--airmail-pale)",
              opacity: isDone || isActive ? 0.7 : 1,
              marginTop: 5,
            }}
          />
        )}
      </div>

      <div className="pb-3">
        <div
          className="body-font fw-semibold mb-1"
          style={{
            color: isCancelled ? "#c8482a" : "var(--airmail-ink)",
            fontSize: "0.84rem",
            opacity: isDone || isActive || isCancelled ? 1 : 0.5,
          }}
        >
          {title}
        </div>

        <div
          className="body-font"
          style={{
            color: "var(--airmail-ink)",
            fontSize: "0.76rem",
            opacity: isDone || isActive || isCancelled ? 0.62 : 0.42,
          }}
        >
          {description}
        </div>
      </div>
    </div>
  );
}

export default function TrackingDetailShipmentPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const shipment = DUMMY_TRACKING_DETAIL.shipment;
  const timeline = DUMMY_TRACKING_DETAIL.timeline;

  const statusMeta = getStatusMeta(shipment.status);
  const StatusIcon = statusMeta.icon;

  const firstTimeline = timeline[0];
  const lastTimeline = timeline[timeline.length - 1];

  const latestBox = getLatestValue(timeline, "box");
  const latestTrip = getLatestValue(timeline, "driverTrip");

  const hasCreated = timeline.some((item) => item.event_type === "created");
  const hasBoxed = timeline.some((item) =>
    ["added_to_box", "box_locked"].includes(item.event_type),
  );
  const hasDeparted = timeline.some((item) => item.event_type === "departed");
  const hasArrived = timeline.some((item) =>
    ["arrived_at_destination", "scanned_by_pic_at_location"].includes(item.event_type),
  );
  const hasCancelled = shipment.status === "cancelled";

  const progressSteps = [
    {
      key: "created",
      title: "Shipment Dibuat",
      description: "Request shipment sudah dicatat oleh sistem.",
      icon: Package,
      isDone: hasCreated,
    },
    {
      key: "boxed",
      title: "Masuk Box",
      description: "Shipment sudah dimasukkan atau dikunci dalam box.",
      icon: Box,
      isDone: hasBoxed,
    },
    {
      key: "departed",
      title: "Driver Berangkat",
      description: "Shipment sedang dibawa menuju lokasi tujuan.",
      icon: Truck,
      isDone: hasDeparted,
    },
    {
      key: "arrived",
      title: "Tiba di Lokasi",
      description: "Shipment sudah tercatat sampai di lokasi tujuan.",
      icon: MapPin,
      isDone: hasArrived,
    },
    {
      key: "cancelled",
      title: "Dibatalkan",
      description: lastTimeline?.metadata?.reason || "Shipment dibatalkan.",
      icon: XCircle,
      isDone: hasCancelled,
      isCancelled: hasCancelled,
    },
  ];

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn d-inline-flex align-items-center gap-2 fw-semibold mb-2"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 38,
                  fontSize: "0.8rem",
                }}
              >
                <ArrowLeft size={15} />
                Kembali
              </button>

              <p
                className="body-font mb-1"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.65,
                  fontSize: "0.8rem",
                }}
              >
                Detail tracking / {id || shipment.code}
              </p>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1
                  className="header-font fw-bold mb-0"
                  style={{
                    color: "var(--airmail-ink)",
                    fontSize: "1.35rem",
                  }}
                >
                  {shipment.code}
                </h1>

                <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
                  {statusMeta.label}
                </span>
              </div>
            </div>
          </div>

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-start gap-3">
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    backgroundColor:
                      shipment.status === "cancelled"
                        ? "rgba(200, 72, 42, 0.08)"
                        : "var(--airmail-pale)",
                    color: shipment.status === "cancelled" ? "#c8482a" : "var(--airmail-ink)",
                  }}
                >
                  <StatusIcon size={21} />
                </div>

                <div>
                  <div className="tracking-code mb-1">STATUS TRACKING</div>

                  <h2
                    className="header-font fw-bold mb-1"
                    style={{
                      color: "var(--airmail-ink)",
                      fontSize: "1.05rem",
                    }}
                  >
                    {statusMeta.label}
                  </h2>

                  <p
                    className="body-font mb-0"
                    style={{
                      color: "var(--airmail-ink)",
                      opacity: 0.62,
                      fontSize: "0.8rem",
                    }}
                  >
                    Shipment terakhir tercatat di {lastTimeline?.location?.name || "-"}.
                  </p>
                </div>
              </div>

              <div
                className="tracking-code align-self-start align-self-md-center"
                style={{
                  backgroundColor: "var(--airmail-pale)",
                  borderRadius: 999,
                  padding: "0.42rem 0.7rem",
                  color: "var(--airmail-mid)",
                }}
              >
                {timeline.length} EVENT
              </div>
            </div>
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftCard>
                <SectionTitle
                  icon={Package}
                  title="Timeline Shipment"
                  description="Riwayat lengkap pergerakan shipment berdasarkan event tracking."
                />

                <div className="mt-4">
                  {timeline.map((item, index) => (
                    <TimelineEvent
                      key={item.id}
                      item={item}
                      isLast={index === timeline.length - 1}
                    />
                  ))}
                </div>
              </SoftCard>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <SectionTitle
                    icon={MapPin}
                    title="Ringkasan Tracking"
                    description="Informasi singkat perjalanan shipment."
                  />

                  <div className="d-flex flex-column gap-2">
                    <InfoRow label="KODE SHIPMENT" value={shipment.code} />
                    <InfoRow label="STATUS" value={statusMeta.label} />
                    <InfoRow label="ASAL" value={firstTimeline?.location?.name} />
                    <InfoRow label="TUJUAN" value={firstTimeline?.toLocation?.name} />
                    <InfoRow label="LOKASI TERAKHIR" value={lastTimeline?.location?.name} />
                    <InfoRow
                      label="BOX TERAKHIR"
                      value={latestBox?.code || "Tidak ada box aktif"}
                    />
                    <InfoRow
                      label="TRIP TERAKHIR"
                      value={latestTrip?.code || "Tidak ada trip aktif"}
                    />
                    <InfoRow label="UPDATE TERAKHIR" value={formatDate(lastTimeline?.created_at)} />
                  </div>
                </SoftCard>

                <SoftCard className="mt-3">
                  <SectionTitle
                    icon={Truck}
                    title="Progress"
                    description="Gambaran tahap perjalanan shipment."
                  />

                  <div className="mt-3">
                    {progressSteps.map((step, index) => (
                      <TrackingStep
                        key={step.key}
                        icon={step.icon}
                        title={step.title}
                        description={step.description}
                        isDone={step.isDone}
                        isActive={index === progressSteps.findLastIndex((item) => item.isDone)}
                        isCancelled={step.isCancelled}
                        isLast={index === progressSteps.length - 1}
                      />
                    ))}
                  </div>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
