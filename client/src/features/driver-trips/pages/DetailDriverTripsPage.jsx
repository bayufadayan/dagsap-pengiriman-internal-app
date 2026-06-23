import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Route,
  Truck,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";

const DUMMY_TRIP_DETAIL_RESPONSE = {
  success: true,
  message: "Detail trip driver berhasil diambil",
  data: {
    id: "ff435cfc-3a90-4f7c-832f-51f949f8d587",
    code: "TRIP-20260617-001",
    driver_id: "99716a48-9302-4165-8855-8cf35de82f24",
    box_id: "37261c88-14da-4fc1-ba50-f4e79468104f",
    from_location_id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
    to_location_id: "a603e227-cabc-4954-b55c-51326ab4fb5a",
    status: "completed",
    departed_at: "2026-06-17T15:31:30.000Z",
    arrived_at: "2026-06-17T15:33:51.000Z",
    completed_at: "2026-06-17T15:40:18.000Z",
    notes: "Trip pagi",
    created_at: "2026-06-17T15:28:26.000Z",
    updated_at: "2026-06-17T15:40:18.000Z",
    driver: {
      id: "99716a48-9302-4165-8855-8cf35de82f24",
      employee_id: "DUMMY-010",
      name: "Edo Santoso Akundummy",
      email: "driver.satu@spid.com",
      role: "driver",
      phone: "",
      position: "Driver",
      default_location_id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
    },
    box: {
      id: "37261c88-14da-4fc1-ba50-f4e79468104f",
      code: "BOX-FAC-STL-20260617",
      location_id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
      box_date: "2026-06-17",
      status: "completed",
      img_qrcode_url: "http://localhost:3000/uploads/qrcode-BOX-FAC-STL-20260617.png",
      locked_at: "2026-06-17T08:50:15.000Z",
      picked_up_at: "2026-06-17T15:31:30.000Z",
      completed_at: "2026-06-17T15:37:54.000Z",
      notes: "Box pengiriman pagi pabrik sentul",
      created_at: "2026-06-17T08:35:38.000Z",
      updated_at: "2026-06-17T15:37:54.000Z",
      location: {
        id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
        name: "PABRIK SENTUL",
        code: "FAC-STL",
        type: "factory",
        address:
          "Leuwinutug, Jl. Olympic Raya No.Kav. H-3, Kawasan Industri, Sentul, Kec. Citeureup, Kabupaten Bogor, Jawa Barat 16810",
        phone: null,
        is_active: true,
      },
      boxShipments: [
        {
          id: "aa5dc4fc-66b3-4e31-90a2-428a06e478ac",
          box_id: "37261c88-14da-4fc1-ba50-f4e79468104f",
          shipment_id: "c14f8fb6-5e24-430a-9cf3-f72345ac58d7",
          added_by_id: "dfcd8d91-8040-4014-9d9b-2ea670473d16",
          source: "pic_scan",
          added_at: "2026-06-17T08:48:01.000Z",
          removed_at: "2026-06-17T15:37:54.000Z",
          created_at: "2026-06-17T08:48:01.000Z",
          updated_at: "2026-06-17T15:37:54.000Z",
          shipment: {
            id: "c14f8fb6-5e24-430a-9cf3-f72345ac58d7",
            code: "SHP-20260617-001",
            sender_name: "Budi Santoso",
            recipient_name: "Siti Wijaya",
            origin_location_id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
            destination_location_id: "a603e227-cabc-4954-b55c-51326ab4fb5a",
            current_location_id: "a603e227-cabc-4954-b55c-51326ab4fb5a",
            current_box_id: null,
            current_driver_trip_id: null,
            status: "cancelled",
            notes: "Untuk Pabrik sentul dan di ttd",
            created_at: "2026-06-17T07:32:58.000Z",
            updated_at: "2026-06-17T16:07:38.000Z",
          },
          addedBy: {
            id: "dfcd8d91-8040-4014-9d9b-2ea670473d16",
            employee_id: "DUMMY-006",
            name: "Ali Santoso Akundummy",
            email: "pic.satu@spid.com",
            role: "pic",
            phone: "",
            position: "Staff",
            default_location_id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
          },
        },
      ],
    },
    fromLocation: {
      id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
      name: "PABRIK SENTUL",
      code: "FAC-STL",
      type: "factory",
      address:
        "Leuwinutug, Jl. Olympic Raya No.Kav. H-3, Kawasan Industri, Sentul, Kec. Citeureup, Kabupaten Bogor, Jawa Barat 16810",
      phone: null,
      is_active: true,
    },
    toLocation: {
      id: "a603e227-cabc-4954-b55c-51326ab4fb5a",
      name: "GRAND WIJAYA",
      code: "OFC-GWJ",
      type: "office",
      address:
        "Grand Wijaya Center, Jl. Wijaya II Blok F 83 B, RT.6/RW.1, Pulo, Kec. Kby. Baru, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12160",
      phone: null,
      is_active: true,
    },
    currentShipments: [],
  },
};

function getStatusMeta(status) {
  const map = {
    pending: {
      label: "Menunggu",
      variant: "pending",
      icon: Clock3,
    },
    departed: {
      label: "Berangkat",
      variant: "transit",
      icon: Truck,
    },
    arrived: {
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
      icon: Clock3,
    },
  };

  return map[status] || map.pending;
}

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatTime(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDateTime(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getDuration(start, end) {
  if (!start || !end) return "-";

  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffMs = endDate - startDate;

  if (Number.isNaN(diffMs) || diffMs < 0) return "-";

  const totalSeconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes <= 0) return `${seconds} detik`;

  return `${minutes} menit ${seconds} detik`;
}

function Greeting() {
  return (
    <div>
      <p
        className="body-font mb-0"
        style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}
      >
        Driver
      </p>
      <h1
        className="header-font fw-bold mb-0"
        style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
      >
        Detail Trip
      </h1>
    </div>
  );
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

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="d-flex align-items-start gap-2">
      <Icon
        size={15}
        color="var(--airmail-ink)"
        className="mt-1 flex-shrink-0"
        style={{ opacity: 0.65 }}
      />

      <div style={{ minWidth: 0 }}>
        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.55, fontSize: "0.72rem" }}
        >
          {label}
        </div>

        <div
          className="body-font fw-semibold"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

function TimelineItem({ title, time, active = false, last = false }) {
  return (
    <div className="d-flex gap-3">
      <div className="d-flex flex-column align-items-center">
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: active ? "var(--airmail-mid)" : "var(--airmail-pale)",
            border: active ? "2px solid var(--airmail-mid)" : "2px solid var(--airmail-pale)",
          }}
        />

        {!last && (
          <div
            style={{
              width: 1,
              minHeight: 34,
              backgroundColor: "var(--airmail-pale)",
            }}
          />
        )}
      </div>

      <div className="pb-3" style={{ minWidth: 0 }}>
        <div
          className="body-font fw-semibold"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
        >
          {title}
        </div>

        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          {time}
        </div>
      </div>
    </div>
  );
}

function ShipmentCard({ boxShipment }) {
  const shipment = boxShipment.shipment;
  const statusMeta = getStatusMeta(shipment.status);

  return (
    <button
      type="button"
      className="tracking-row w-100 text-start border-0"
      style={{
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: "1rem",
      }}
    >
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div style={{ minWidth: 0 }}>
          <div className="tracking-code mb-1">{shipment.code}</div>

          <div
            className="body-font fw-semibold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
          >
            {shipment.sender_name} → {shipment.recipient_name}
          </div>
        </div>

        <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
          {statusMeta.label}
        </span>
      </div>

      <div
        className="d-flex align-items-center gap-2 mb-2 body-font"
        style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}
      >
        <Package size={15} style={{ opacity: 0.65 }} />
        <span className="text-truncate">{shipment.notes || "-"}</span>
      </div>

      <div
        className="d-flex align-items-center justify-content-between gap-3 mt-3 pt-3"
        style={{ borderTop: "1px solid var(--airmail-pale)" }}
      >
        <div className="d-flex align-items-center gap-2">
          <User size={16} color="var(--airmail-ink)" style={{ opacity: 0.7 }} />
          <span
            className="body-font"
            style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
          >
            Ditambahkan oleh {boxShipment.addedBy?.name || "-"}
          </span>
        </div>

        <div
          className="d-flex align-items-center gap-1 body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
        >
          <CalendarDays size={14} />
          {formatDate(boxShipment.added_at)}
        </div>
      </div>
    </button>
  );
}

export default function DetailDriverTripPage() {
  const navigate = useNavigate();

  const trip = DUMMY_TRIP_DETAIL_RESPONSE.data;
  const statusMeta = getStatusMeta(trip.status);
  const StatusIcon = statusMeta.icon;

  const boxShipments = trip.box?.boxShipments || [];

  return (
    <MainLayout navItems={NAV_ITEMS_DRIVER} greeting={<Greeting />}>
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
                className="btn d-inline-flex align-items-center gap-2 body-font fw-semibold mb-3"
                style={{
                  color: "var(--airmail-ink)",
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 6,
                  padding: "0.45rem 0.75rem",
                  fontSize: "0.8rem",
                  backgroundColor: "#fff",
                }}
              >
                <ArrowLeft size={15} />
                Kembali
              </button>

              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Detail perjalanan box
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                {trip.code}
              </h1>
            </div>

            <div
              className="postmark d-none d-md-flex align-items-center justify-content-center text-center"
              style={{ width: 82, height: 82, transform: "rotate(-5deg)" }}
            >
              <span className="postmark__label" style={{ fontSize: "0.62rem" }}>
                TRIP DETAIL
              </span>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <button
                type="button"
                className="tracking-row w-100 text-start border-0 mb-3"
                style={{
                  backgroundColor: "#fff",
                  borderRadius: 8,
                  padding: "1rem",
                }}
              >
                <div className="d-flex align-items-start justify-content-between gap-3">
                  <div style={{ minWidth: 0 }}>
                    <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                      <span className="tracking-code">{trip.code}</span>
                    </div>

                    <div
                      className="body-font fw-semibold mb-2"
                      style={{ color: "var(--airmail-ink)", fontSize: "0.92rem" }}
                    >
                      {trip.fromLocation.name} → {trip.toLocation.name}
                    </div>
                  </div>

                  <span className={`status-stamp status-stamp--${statusMeta.variant}`}>
                    {statusMeta.label}
                  </span>
                </div>

                <div
                  className="d-flex align-items-center gap-2 mb-2 body-font"
                  style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}
                >
                  <MapPin size={15} style={{ opacity: 0.65 }} />
                  <span className="text-truncate">{trip.fromLocation.code}</span>
                  <ArrowRight size={14} style={{ opacity: 0.5 }} />
                  <span className="text-truncate">{trip.toLocation.code}</span>
                </div>

                <div
                  className="d-flex align-items-center gap-2 mb-2 body-font"
                  style={{ color: "var(--airmail-ink)", fontSize: "0.8rem" }}
                >
                  <Package size={15} style={{ opacity: 0.65 }} />
                  <span className="text-truncate">{trip.box.code}</span>
                </div>

                <div
                  className="d-flex align-items-center justify-content-between gap-3 mt-3 pt-3"
                  style={{ borderTop: "1px solid var(--airmail-pale)" }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <StatusIcon size={16} color="var(--airmail-ink)" style={{ opacity: 0.7 }} />
                    <span
                      className="body-font"
                      style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.78rem" }}
                    >
                      {formatTime(trip.departed_at)} - {formatTime(trip.completed_at)} ·{" "}
                      {getDuration(trip.departed_at, trip.completed_at)}
                    </span>
                  </div>

                  <div
                    className="d-flex align-items-center gap-1 body-font"
                    style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.76rem" }}
                  >
                    <CalendarDays size={14} />
                    {formatDate(trip.created_at)}
                  </div>
                </div>
              </button>

              <SoftCard className="mb-3">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Route size={17} color="var(--airmail-ink)" />

                  <h2
                    className="header-font fw-bold mb-0"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Rute Trip
                  </h2>
                </div>

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <div
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        borderRadius: 8,
                        padding: "1rem",
                        backgroundColor: "#fff",
                      }}
                    >
                      <div className="tracking-code mb-2">ASAL</div>

                      <h3
                        className="header-font fw-bold mb-1"
                        style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
                      >
                        {trip.fromLocation.name}
                      </h3>

                      <p
                        className="body-font mb-2"
                        style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
                      >
                        {trip.fromLocation.code} · {trip.fromLocation.type}
                      </p>

                      <p
                        className="body-font mb-0"
                        style={{
                          color: "var(--airmail-ink)",
                          opacity: 0.68,
                          fontSize: "0.78rem",
                          lineHeight: 1.45,
                        }}
                      >
                        {trip.fromLocation.address}
                      </p>
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <div
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        borderRadius: 8,
                        padding: "1rem",
                        backgroundColor: "#fff",
                      }}
                    >
                      <div className="tracking-code mb-2">TUJUAN</div>

                      <h3
                        className="header-font fw-bold mb-1"
                        style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
                      >
                        {trip.toLocation.name}
                      </h3>

                      <p
                        className="body-font mb-2"
                        style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
                      >
                        {trip.toLocation.code} · {trip.toLocation.type}
                      </p>

                      <p
                        className="body-font mb-0"
                        style={{
                          color: "var(--airmail-ink)",
                          opacity: 0.68,
                          fontSize: "0.78rem",
                          lineHeight: 1.45,
                        }}
                      >
                        {trip.toLocation.address}
                      </p>
                    </div>
                  </div>
                </div>
              </SoftCard>

              <SoftCard>
                <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
                  <div>
                    <h2
                      className="header-font fw-bold mb-1"
                      style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                    >
                      Shipment Dalam Box
                    </h2>

                    <p
                      className="body-font mb-0"
                      style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                    >
                      Daftar shipment yang pernah masuk ke box pada trip ini.
                    </p>
                  </div>

                  <span className="status-stamp status-stamp--pending">
                    {boxShipments.length} Shipment
                  </span>
                </div>

                {boxShipments.length > 0 ? (
                  <div className="d-flex flex-column gap-2">
                    {boxShipments.map((boxShipment) => (
                      <ShipmentCard key={boxShipment.id} boxShipment={boxShipment} />
                    ))}
                  </div>
                ) : (
                  <div
                    className="tracking-row text-center"
                    style={{
                      borderRadius: 8,
                      backgroundColor: "#fff",
                      color: "var(--airmail-ink)",
                    }}
                  >
                    Belum ada shipment pada box ini.
                  </div>
                )}
              </SoftCard>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <h2
                    className="header-font fw-bold mb-2"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Informasi Trip
                  </h2>

                  <div className="d-flex flex-column gap-3 mt-3">
                    <InfoRow icon={Truck} label="Driver" value={trip.driver.name} />
                    <InfoRow icon={Package} label="Box" value={trip.box.code} />
                    <InfoRow
                      icon={Clock3}
                      label="Durasi"
                      value={getDuration(trip.departed_at, trip.completed_at)}
                    />
                    <InfoRow
                      icon={CalendarDays}
                      label="Tanggal"
                      value={formatDate(trip.created_at)}
                    />
                  </div>
                </SoftCard>

                <SoftCard className="mt-3">
                  <h2
                    className="header-font fw-bold mb-3"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Timeline Trip
                  </h2>

                  <TimelineItem
                    title="Box dikunci"
                    time={formatDateTime(trip.box.locked_at)}
                    active
                  />
                  <TimelineItem
                    title="Driver mengambil box"
                    time={formatDateTime(trip.box.picked_up_at)}
                    active
                  />
                  <TimelineItem
                    title="Trip dimulai"
                    time={formatDateTime(trip.departed_at)}
                    active
                  />
                  <TimelineItem title="Driver tiba" time={formatDateTime(trip.arrived_at)} active />
                  <TimelineItem
                    title="Trip selesai"
                    time={formatDateTime(trip.completed_at)}
                    active
                    last
                  />
                </SoftCard>

                <SoftCard className="mt-3" style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}>
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <Route size={16} color="var(--airmail-ink)" />
                    <div className="tracking-code">CATATAN</div>
                  </div>

                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                  >
                    {trip.notes || "Tidak ada catatan untuk trip ini."}
                  </p>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
