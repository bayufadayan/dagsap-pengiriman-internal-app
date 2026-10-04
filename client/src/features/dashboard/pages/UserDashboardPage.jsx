import "./UserDashboardPage.css";

import { Inbox, MapPinned, PackageCheck, PackagePlus, Truck } from "lucide-react";
import { useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import TrackingSearchModal from "@/features/auth/components/TrackingSearchModal";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import IncomingShipmentCard from "@/features/dashboard/components/IncomingShipmentCard";

const previewIncomingShipments = [
  {
    id: 145,
    code: "SPID-20261004-012",
    sender: {
      id: 8,
      name: "Ahmad Fauzan",
    },
    recipient: {
      id: 21,
      name: "Muhamad Bayu",
    },
    origin_location: {
      id: 1,
      code: "HO",
      name: "Head Office",
    },
    destination_location: {
      id: 3,
      code: "STL",
      name: "Pabrik Sentul",
    },
    current_location: {
      id: 1,
      code: "HO",
      name: "Head Office",
    },
    category: "document",
    notes: null,
    status: "in_transit",
    item_count: 1,
    total_quantity: 1,
    items: [
      {
        id: 301,
        name: "Dokumen Invoice Pembelian Deterjen Bubuk",
        quantity: 1,
        image_url: null,
        description: null,
        position: 1,
      },
      {
        id: 301,
        name: "Dokumen Invoice",
        quantity: 1,
        image_url: null,
        description: null,
        position: 2,
      },
    ],
    tracking_preview: {
      events: [],
      next_step: null,
    },
    created_at: "2026-10-04T07:15:22.000Z",
  },
  {
    id: 146,
    code: "SPID-20261004-0012",
    sender: {
      id: 8,
      name: "Ahmad Fauzan",
    },
    recipient: {
      id: 21,
      name: "Muhamad Bayu",
    },
    origin_location: {
      id: 1,
      code: "HO",
      name: "Head Office",
    },
    destination_location: {
      id: 3,
      code: "PLANT",
      name: "Plant",
    },
    current_location: {
      id: 1,
      code: "HO",
      name: "Head Office",
    },
    category: "document",
    notes: null,
    status: "in_transit",
    item_count: 1,
    total_quantity: 1,
    items: [
      {
        id: 302,
        name: "Dokumen Invoice",
        quantity: 1,
        image_url: null,
        description: null,
        position: 1,
      },
    ],
    tracking_preview: {
      events: [],
      next_step: null,
    },
    created_at: "2026-10-04T07:15:22.000Z",
  },
  {
    id: 147,
    code: "SPID-20261004-0013",
    sender: {
      id: 8,
      name: "Ahmad Fauzan",
    },
    recipient: {
      id: 21,
      name: "Muhamad Bayu",
    },
    origin_location: {
      id: 1,
      code: "HO",
      name: "Head Office",
    },
    destination_location: {
      id: 3,
      code: "PLANT",
      name: "Plant",
    },
    current_location: {
      id: 1,
      code: "HO",
      name: "Head Office",
    },
    category: "document",
    notes: null,
    status: "in_transit",
    item_count: 1,
    total_quantity: 1,
    items: [
      {
        id: 303,
        name: "Dokumen Invoice",
        quantity: 1,
        image_url: null,
        description: null,
        position: 1,
      },
    ],
    tracking_preview: {
      events: [],
      next_step: null,
    },
    created_at: "2026-10-04T07:15:22.000Z",
  },
];

const previewStatistics = {
  active_outgoing: 3,
  incoming_unfinished: previewIncomingShipments.length,
  completed_total: 18,
  total_created: 24,
};

const previewIncomingState = {
  isLoading: false,
  errorMessage: "",
};

export default function UserDashboardPage() {
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [query, setQuery] = useState("");

  return (
    <div className="user-dashboard">
      <PageHeader
        title="Dashboard"
        description="Ringkasan pengiriman dan aktivitas terbaru Anda."
        action={
          <button
            className="user-dashboard__track-button"
            type="button"
            onClick={() => setIsTrackingOpen(true)}
            aria-haspopup="dialog"
          >
            <MapPinned size={17} aria-hidden="true" />
            <span>Lacak pengiriman</span>
          </button>
        }
      />

      <section className="user-dashboard__stats" aria-label="Ringkasan pengiriman">
        <MyStatsCard
          label="Kiriman Saya Aktif"
          count={previewStatistics.active_outgoing}
          icon={Truck}
          variant="primary"
        />
        <MyStatsCard
          label="Kiriman Masuk Aktif"
          count={previewStatistics.incoming_unfinished}
          icon={Inbox}
          variant="info"
        />
        <MyStatsCard
          label="Kiriman Saya Selesai"
          count={previewStatistics.completed_total}
          icon={PackageCheck}
          variant="warning"
        />
        <MyStatsCard
          label="Total Kiriman Dibuat"
          count={previewStatistics.total_created}
          icon={PackagePlus}
          variant="neutral"
        />
      </section>

      <section className="user-dashboard__action" role="search">
        <MySearchField
          label="Cari kode shipment, pengirim, atau penerima"
          showLabel={false}
          placeholder="Cari kode shipment, pengirim, atau penerima"
          className="user-dashboard__search-button"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <MyButton color="red" className="user-dashboard__create-button" to="/preview">
          <PackagePlus size={20} aria-hidden="true" /> Buat Pengiriman
        </MyButton>
      </section>

      <div className="user-dashboard__columns">
        <div className="user-dashboard__left-column">
          <DashboardSection id="incoming-shipments-title" icon={Inbox} title="Kiriman Datang">
            {previewIncomingState.isLoading ? (
              <div className="user-dashboard__data-state" role="status" aria-live="polite">
                <strong>Memuat kiriman datang</strong>
                <span>Informasi kiriman sedang disiapkan.</span>
              </div>
            ) : previewIncomingState.errorMessage ? (
              <div className="user-dashboard__data-state" role="alert">
                <strong>Kiriman datang belum dapat dimuat</strong>
                <span>{previewIncomingState.errorMessage}</span>
              </div>
            ) : previewIncomingShipments.length > 0 ? (
              <ul className="user-dashboard__incoming-list" aria-label="Daftar kiriman datang">
                {previewIncomingShipments.map((shipment, index) => (
                  <li key={`${shipment.id}-${shipment.code}-${index}`}>
                    <IncomingShipmentCard shipment={shipment} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="user-dashboard__data-state" role="status">
                <strong>Tidak ada kiriman yang cocok</strong>
                <span>Coba gunakan kode shipment, nama pengirim, atau nama penerima lain.</span>
              </div>
            )}
          </DashboardSection>
        </div>

        <div className="user-dashboard__right-column"></div>
      </div>

      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
