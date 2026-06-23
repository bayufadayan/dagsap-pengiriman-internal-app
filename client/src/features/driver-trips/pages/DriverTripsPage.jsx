import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  MapPin,
  Package,
  Route,
  Search,
  Truck,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_DRIVER } from "@/lib/constants/navDriver";

const DUMMY_TRIPS_RESPONSE = {
  success: true,
  message: "Daftar trip driver berhasil diambil",
  data: {
    rows: [
      {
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
      },
    ],
    pagination: {
      page: 1,
      limit: 10,
      totalData: 1,
      totalPage: 1,
    },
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
        Riwayat Trip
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

function SearchBox() {
  return (
    <div
      className="d-flex align-items-center gap-2"
      style={{
        border: "1px solid var(--airmail-pale)",
        borderRadius: 6,
        minHeight: 44,
        padding: "0 0.75rem",
        backgroundColor: "#fff",
      }}
    >
      <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
      <input
        type="text"
        placeholder="Cari kode trip, box, lokasi..."
        className="border-0 body-font flex-grow-1"
        style={{
          color: "var(--airmail-ink)",
          fontSize: "0.86rem",
          minWidth: 0,
          outline: "none",
          boxShadow: "none",
        }}
      />
    </div>
  );
}

function StatusFilter({ activeFilter, onChange }) {
  const filters = [
    { key: "all", label: "Semua" },
    { key: "pending", label: "Pending" },
    { key: "departed", label: "Berangkat" },
    { key: "completed", label: "Selesai" },
  ];

  return (
    <div className="d-flex gap-2 overflow-auto pb-1">
      {filters.map((filter) => {
        const isActive = activeFilter === filter.key;

        return (
          <button
            key={filter.key}
            type="button"
            onClick={() => onChange(filter.key)}
            className="btn body-font fw-semibold flex-shrink-0"
            style={{
              backgroundColor: isActive ? "var(--airmail-mid)" : "#fff",
              color: isActive ? "var(--airmail-white)" : "var(--airmail-ink)",
              border: "1px solid var(--airmail-pale)",
              borderRadius: 999,
              padding: "0.45rem 0.85rem",
              fontSize: "0.78rem",
            }}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

function TripCard({ trip }) {
  const statusMeta = getStatusMeta(trip.status);
  const StatusIcon = statusMeta.icon;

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
  );
}

export default function DriverTripsPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  const trips = DUMMY_TRIPS_RESPONSE.data.rows;

  const filteredTrips =
    activeFilter === "all" ? trips : trips.filter((trip) => trip.status === activeFilter);

  const totalCompleted = trips.filter((trip) => trip.status === "completed").length;
  const totalPending = trips.filter((trip) => trip.status === "pending").length;
  const totalDeparted = trips.filter((trip) => trip.status === "departed").length;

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
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Riwayat perjalanan box
              </p>
              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Driver Trips
              </h1>
            </div>

            <div
              className="postmark d-none d-md-flex align-items-center justify-content-center text-center"
              style={{ width: 82, height: 82, transform: "rotate(-5deg)" }}
            >
              <span className="postmark__label" style={{ fontSize: "0.62rem" }}>
                TRIP LOG
              </span>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <SoftCard className="mb-3">
                <div className="row g-2 align-items-center">
                  <div className="col-12 col-md-8">
                    <SearchBox />
                  </div>

                  <div className="col-12 col-md-4">
                    <button
                      type="button"
                      className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                      style={{
                        border: "1px solid var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        borderRadius: 6,
                        minHeight: 44,
                        fontSize: "0.84rem",
                      }}
                    >
                      <Filter size={16} />
                      Filter Lanjutan
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <StatusFilter activeFilter={activeFilter} onChange={setActiveFilter} />
                </div>
              </SoftCard>

              <div className="d-flex flex-column gap-2">
                {filteredTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <h2
                    className="header-font fw-bold mb-2"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Ringkasan Trip
                  </h2>

                  <p
                    className="body-font mb-3"
                    style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
                  >
                    Status perjalanan box yang pernah Anda lakukan.
                  </p>

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">TOTAL</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Semua trip
                        </div>
                      </div>
                      <strong style={{ color: "var(--airmail-ink)" }}>{trips.length}</strong>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">PENDING</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Menunggu proses
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--pending">{totalPending}</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">BERANGKAT</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Sedang perjalanan
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--transit">{totalDeparted}</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">SELESAI</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          Trip selesai
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--done">{totalCompleted}</span>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard
                  className="mt-3 d-none d-lg-block"
                  style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                >
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <Route size={16} color="var(--airmail-ink)" />
                    <div className="tracking-code">CATATAN</div>
                  </div>

                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}
                  >
                    Halaman ini hanya tampilan dummy. Nanti tinggal ganti data
                    <span className="fw-semibold"> DUMMY_TRIPS_RESPONSE</span> dengan response API.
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
