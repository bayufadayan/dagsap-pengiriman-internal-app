import { useParams } from "react-router-dom";
import {
  ArrowRight,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Image,
  MapPin,
  Package,
  QrCode,
  RotateCcw,
  Truck,
  UserRound,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_PIC } from "@/lib/constants/navPic";

const DUMMY_SHIPMENTS = [
  {
    id: "shp-001",
    code: "SHP-20260623-021",
    sender_name: "Siti Wijaya",
    sender_phone: "0812-1111-2222",
    recipient_name: "Budi Santoso",
    recipient_phone: "0812-3333-4444",
    status: "at_location",
    is_round_trip: true,
    notes: "Dokumen perlu ditandatangani PIC Sentul.",
    created_at: "2026-06-23T08:10:00.000Z",
    originLocation: { name: "GRAND WIJAYA", code: "OFC-GWJ", address: "Jakarta Selatan" },
    destinationLocation: { name: "PABRIK SENTUL", code: "FAC-STL", address: "Sentul, Bogor" },
    currentLocation: { name: "PABRIK SENTUL", code: "FAC-STL" },
    currentBox: { id: "incoming-box-001", code: "BOX-20260623-GWJ-001", status: "arrived" },
    currentDriverTrip: { code: "TRIP-20260623-002", status: "arrived", driver: { name: "Andi Saputra" } },
    items: [
      { id: "item-001", item_name: "Dokumen Kontrak Konsumen Deposit", quantity: 1, description: "Map coklat", img_item_url: "" },
      { id: "item-002", item_name: "Invoice Internal", quantity: 2, description: "Amplop putih", img_item_url: "" },
    ],
    tracking: [
      { id: "trk-001", event_type: "created", title: "Shipment dibuat", description: "Request pengiriman dibuat oleh user.", created_at: "2026-06-23T08:10:00.000Z" },
      { id: "trk-002", event_type: "scanned_by_origin_pic", title: "Dipindai PIC Origin", description: "Shipment diterima PIC Grand Wijaya.", created_at: "2026-06-23T08:24:00.000Z" },
      { id: "trk-003", event_type: "added_to_box", title: "Masuk Box", description: "Shipment dimasukkan ke BOX-20260623-GWJ-001.", created_at: "2026-06-23T08:31:00.000Z" },
      { id: "trk-004", event_type: "arrived_at_location", title: "Sampai Lokasi", description: "Box tiba di Pabrik Sentul.", created_at: "2026-06-23T09:35:00.000Z" },
    ],
  },
];

function Greeting() {
  return (
    <div>
      <p className="body-font mb-0" style={{ color: "var(--airmail-ink)", opacity: 0.7, fontSize: "0.85rem" }}>
        Detail
      </p>
      <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>
        Shipment PIC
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

function getStatusMeta(status) {
  const map = {
    pending: { label: "Pending", variant: "pending" },
    at_origin: { label: "Di Origin", variant: "pending" },
    boxed: { label: "Dalam Box", variant: "transit" },
    picked_up: { label: "Dibawa", variant: "transit" },
    in_transit: { label: "Transit", variant: "transit" },
    at_location: { label: "Di Lokasi", variant: "transit" },
    delivered: { label: "Terkirim", variant: "done" },
    confirmed: { label: "Dikonfirmasi", variant: "done" },
    completed: { label: "Selesai", variant: "done" },
    return_requested: { label: "Return", variant: "urgent" },
    returning: { label: "Returning", variant: "urgent" },
    cancelled: { label: "Dibatalkan", variant: "urgent" },
  };
  return map[status] || map.pending;
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-3">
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
        <Icon size={16} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="body-font"
          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem", wordBreak: "break-word" }}
        >
          {value || "-"}
        </div>
      </div>
    </div>
  );
}

function ItemCard({ item }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 46,
          height: 46,
          borderRadius: 8,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        {item.img_item_url ? <Image size={18} /> : <Package size={18} />}
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">QTY {item.quantity}</div>
        <div className="body-font fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}>
          {item.item_name}
        </div>
        <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.78rem" }}>
          {item.description || "Tidak ada deskripsi"}
        </div>
      </div>
    </div>
  );
}

function TrackingTimeline({ events }) {
  return (
    <div className="d-flex flex-column gap-2">
      {events.map((event, index) => (
        <div key={event.id} className="tracking-row d-flex align-items-start gap-3">
          <div
            className="d-flex align-items-center justify-content-center flex-shrink-0 body-font fw-bold"
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              backgroundColor: index === events.length - 1 ? "var(--airmail-mid)" : "var(--airmail-pale)",
              color: index === events.length - 1 ? "var(--airmail-white)" : "var(--airmail-ink)",
              fontSize: "0.72rem",
            }}
          >
            {index + 1}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <div className="tracking-code">{event.title}</div>
              <span className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}>
                {formatDate(event.created_at)}
              </span>
            </div>
            <div className="body-font" style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.8rem" }}>
              {event.description}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PicShipmentDetailPage() {
  const { id } = useParams();
  const shipment = DUMMY_SHIPMENTS.find((item) => item.id === id) || DUMMY_SHIPMENTS[0];
  const statusMeta = getStatusMeta(shipment.status);

  return (
    <MainLayout navItems={NAV_ITEMS_PIC} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />
        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
                Detail kiriman untuk kebutuhan PIC
              </p>
              <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
                {shipment.code}
              </h1>
            </div>
            <span className={`status-stamp status-stamp--${statusMeta.variant} align-self-start`}>{statusMeta.label}</span>
          </div>

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
                  <span className="tracking-code">{shipment.currentLocation.code}</span>
                  {shipment.is_round_trip && (
                    <span className="d-inline-flex align-items-center gap-1 body-font fw-semibold" style={{ color: "var(--airmail-mid)", backgroundColor: "var(--airmail-pale)", borderRadius: 999, padding: "0.22rem 0.5rem", fontSize: "0.7rem" }}>
                      <RotateCcw size={12} /> Round Trip
                    </span>
                  )}
                </div>
                <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.08rem" }}>
                  {shipment.sender_name} → {shipment.recipient_name}
                </h2>
                <div className="d-flex align-items-center gap-2 body-font flex-wrap" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                  <MapPin size={15} style={{ opacity: 0.65 }} />
                  <span>{shipment.originLocation.name}</span>
                  <ArrowRight size={14} style={{ opacity: 0.5 }} />
                  <span>{shipment.destinationLocation.name}</span>
                </div>
              </div>
              <div className="postmark d-none d-md-flex" style={{ width: 76, height: 76, transform: "rotate(-5deg)" }}>
                <span className="postmark__label" style={{ fontSize: "0.62rem" }}>PIC DETAIL</span>
              </div>
            </div>
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <UserRound size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Pihak Terkait</h2>
                  </div>
                  <div className="row g-2">
                    <div className="col-12"><InfoRow icon={UserRound} label="PENGIRIM" value={`${shipment.sender_name} · ${shipment.sender_phone}`} /></div>
                    <div className="col-12"><InfoRow icon={UserRound} label="PENERIMA" value={`${shipment.recipient_name} · ${shipment.recipient_phone}`} /></div>
                    <div className="col-12"><InfoRow icon={CalendarDays} label="DIBUAT" value={formatDate(shipment.created_at)} /></div>
                    <div className="col-12"><InfoRow icon={FileText} label="CATATAN" value={shipment.notes} /></div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Box size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Posisi Saat Ini</h2>
                  </div>
                  <div className="row g-2">
                    <div className="col-12"><InfoRow icon={MapPin} label="LOKASI" value={`${shipment.currentLocation.name} · ${shipment.currentLocation.code}`} /></div>
                    <div className="col-12"><InfoRow icon={Box} label="BOX" value={shipment.currentBox.code} /></div>
                    <div className="col-12"><InfoRow icon={Truck} label="TRIP" value={`${shipment.currentDriverTrip.code} · ${shipment.currentDriverTrip.driver.name}`} /></div>
                  </div>
                </SoftCard>
              </div>
            </div>

            <div className="col-12 col-lg-8">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Package size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Item Kiriman</h2>
                  </div>
                  <div className="row g-2">
                    {shipment.items.map((item) => (
                      <div key={item.id} className="col-12 col-md-6">
                        <ItemCard item={item} />
                      </div>
                    ))}
                  </div>
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Clock3 size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Tracking Timeline</h2>
                  </div>
                  <TrackingTimeline events={shipment.tracking} />
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <QrCode size={17} color="var(--airmail-ink)" />
                    <h2 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}>Aksi PIC</h2>
                  </div>
                  <div className="row g-2">
                    <div className="col-12 col-md-4">
                      <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold" style={{ backgroundColor: "var(--airmail-mid)", color: "var(--airmail-white)", borderRadius: 6, border: "none", minHeight: 42, fontSize: "0.82rem" }}>
                        <CheckCircle2 size={15} /> Tandai Diterima
                      </button>
                    </div>
                    <div className="col-12 col-md-4">
                      <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold" style={{ color: "var(--airmail-ink)", border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 42, fontSize: "0.82rem" }}>
                        <RotateCcw size={15} /> Return
                      </button>
                    </div>
                    <div className="col-12 col-md-4">
                      <button type="button" className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold" style={{ color: "var(--airmail-ink)", border: "1px solid var(--airmail-pale)", borderRadius: 6, minHeight: 42, fontSize: "0.82rem" }}>
                        <FileText size={15} /> Complaint
                      </button>
                    </div>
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
