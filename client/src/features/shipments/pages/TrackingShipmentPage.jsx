import { useState } from "react";
import { ArrowRight, CalendarDays, MapPin, PackageSearch, Search, SearchX } from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";

const DUMMY_SHIPMENT = {
  code: "SHP-20260618-001",
  status: "pending",
  sender_name: "Budi Santoso",
  recipient_name: "Siti Wijaya",
  created_at: "18 Jun 2026",
  origin_location: "PABRIK SENTUL",
  destination_location: "GRAND WIJAYA",
  current_location: "PABRIK SENTUL",
};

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

function getStatusBadge(status) {
  switch (status) {
    case "completed":
      return <span className="status-stamp status-stamp--done">Selesai</span>;

    case "cancelled":
      return <span className="status-stamp status-stamp--urgent">Dibatalkan</span>;

    case "in_transit":
      return <span className="status-stamp status-stamp--transit">Dalam Perjalanan</span>;

    default:
      return <span className="status-stamp status-stamp--pending">Pending</span>;
  }
}

export default function TrackingShipmentPage() {
  const [trackingCode, setTrackingCode] = useState("");
  const [searchState, setSearchState] = useState("initial");
  // initial | found | not-found

  function handleSearch() {
    if (trackingCode.trim().toUpperCase() === DUMMY_SHIPMENT.code) {
      setSearchState("found");
    } else {
      setSearchState("not-found");
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="mt-3 mt-md-0 mb-4">
            <p
              className="body-font mb-1"
              style={{
                color: "var(--airmail-ink)",
                opacity: 0.65,
                fontSize: "0.8rem",
              }}
            >
              Lacak status pengiriman
            </p>

            <h1
              className="header-font fw-bold mb-0"
              style={{
                color: "var(--airmail-ink)",
                fontSize: "1.35rem",
              }}
            >
              Tracking Shipment
            </h1>
          </div>

          <div className="mx-auto" style={{ maxWidth: 1200 }}>
            <SoftCard>
              <div className="d-flex align-items-center gap-2 mb-3">
                <PackageSearch size={20} color="var(--airmail-ink)" />

                <h2
                  className="header-font fw-bold mb-0"
                  style={{
                    color: "var(--airmail-ink)",
                    fontSize: "1rem",
                  }}
                >
                  Cari Shipment
                </h2>
              </div>

              <p
                className="body-font mb-3"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.62,
                  fontSize: "0.82rem",
                }}
              >
                Masukkan kode shipment untuk melihat status dan posisi terkini.
              </p>

              <div className="row g-2">
                <div className="col-12 col-md">
                  <div
                    className="d-flex align-items-center gap-2"
                    style={{
                      border: "1px solid var(--airmail-pale)",
                      borderRadius: 6,
                      minHeight: 46,
                      padding: "0 0.75rem",
                    }}
                  >
                    <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.5 }} />

                    <input
                      type="text"
                      value={trackingCode}
                      onChange={(event) => setTrackingCode(event.target.value)}
                      placeholder="Contoh: SHP-20260618-001"
                      className="border-0 body-font flex-grow-1"
                      style={{
                        outline: "none",
                        boxShadow: "none",
                        color: "var(--airmail-ink)",
                        fontSize: "0.86rem",
                      }}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-auto">
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="btn w-100 fw-semibold"
                    style={{
                      backgroundColor: "var(--airmail-mid)",
                      color: "white",
                      border: "none",
                      borderRadius: 6,
                      minHeight: 46,
                      minWidth: 140,
                    }}
                  >
                    Cari Shipment
                  </button>
                </div>
              </div>
            </SoftCard>

            {searchState === "initial" && (
              <SoftCard className="mt-3">
                <div className="text-center py-4">
                  <PackageSearch size={52} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />

                  <h3
                    className="header-font fw-bold mt-3 mb-2"
                    style={{
                      color: "var(--airmail-ink)",
                      fontSize: "1rem",
                    }}
                  >
                    Belum Ada Pencarian
                  </h3>

                  <p
                    className="body-font mb-0"
                    style={{
                      color: "var(--airmail-ink)",
                      opacity: 0.6,
                      fontSize: "0.82rem",
                    }}
                  >
                    Masukkan kode shipment untuk memulai tracking.
                  </p>
                </div>
              </SoftCard>
            )}

            {searchState === "not-found" && (
              <SoftCard className="mt-3">
                <div className="text-center py-4">
                  <SearchX size={52} color="var(--airmail-ink)" style={{ opacity: 0.45 }} />

                  <h3
                    className="header-font fw-bold mt-3 mb-2"
                    style={{
                      color: "var(--airmail-ink)",
                      fontSize: "1rem",
                    }}
                  >
                    Shipment Tidak Ditemukan
                  </h3>

                  <p
                    className="body-font mb-0"
                    style={{
                      color: "var(--airmail-ink)",
                      opacity: 0.6,
                      fontSize: "0.82rem",
                    }}
                  >
                    Periksa kembali kode shipment yang Anda masukkan.
                  </p>
                </div>
              </SoftCard>
            )}

            {searchState === "found" && (
              <SoftCard className="mt-3">
                <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                  <div>
                    <div className="tracking-code mb-1">KODE SHIPMENT</div>

                    <h2
                      className="header-font fw-bold mb-0"
                      style={{
                        color: "var(--airmail-ink)",
                        fontSize: "1.05rem",
                      }}
                    >
                      {DUMMY_SHIPMENT.code}
                    </h2>
                  </div>

                  {getStatusBadge(DUMMY_SHIPMENT.status)}
                </div>

                <div
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    borderRadius: 8,
                    padding: "1rem",
                    background: "rgba(234,241,251,.35)",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                    <div>
                      <div className="tracking-code mb-1">ASAL</div>

                      <div
                        className="body-font fw-semibold"
                        style={{
                          color: "var(--airmail-ink)",
                        }}
                      >
                        {DUMMY_SHIPMENT.origin_location}
                      </div>
                    </div>

                    <ArrowRight size={18} color="var(--airmail-ink)" />

                    <div>
                      <div className="tracking-code mb-1">TUJUAN</div>

                      <div
                        className="body-font fw-semibold"
                        style={{
                          color: "var(--airmail-ink)",
                        }}
                      >
                        {DUMMY_SHIPMENT.destination_location}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 d-flex flex-column gap-2">
                  <div className="tracking-row">
                    <div className="tracking-code mb-1">POSISI SAAT INI</div>

                    <div
                      className="d-flex align-items-center gap-2 body-font"
                      style={{
                        color: "var(--airmail-ink)",
                        fontSize: "0.84rem",
                      }}
                    >
                      <MapPin size={14} />
                      {DUMMY_SHIPMENT.current_location}
                    </div>
                  </div>

                  <div className="tracking-row">
                    <div className="tracking-code mb-1">PENGIRIM</div>

                    <div
                      className="body-font"
                      style={{
                        color: "var(--airmail-ink)",
                        fontSize: "0.84rem",
                      }}
                    >
                      {DUMMY_SHIPMENT.sender_name}
                    </div>
                  </div>

                  <div className="tracking-row">
                    <div className="tracking-code mb-1">PENERIMA</div>

                    <div
                      className="body-font"
                      style={{
                        color: "var(--airmail-ink)",
                        fontSize: "0.84rem",
                      }}
                    >
                      {DUMMY_SHIPMENT.recipient_name}
                    </div>
                  </div>

                  <div className="tracking-row">
                    <div className="tracking-code mb-1">DIBUAT</div>

                    <div
                      className="d-flex align-items-center gap-2 body-font"
                      style={{
                        color: "var(--airmail-ink)",
                        fontSize: "0.84rem",
                      }}
                    >
                      <CalendarDays size={14} />
                      {DUMMY_SHIPMENT.created_at}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn mt-3 w-100 fw-semibold"
                  style={{
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    borderRadius: 6,
                    minHeight: 44,
                  }}
                >
                  Lihat Detail Shipment
                </button>
              </SoftCard>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
