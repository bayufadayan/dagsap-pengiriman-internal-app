import "./UserDashboardPage.css";

import { Inbox, MapPinned, PackageCheck, PackagePlus, Send, Truck } from "lucide-react";
import { useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import TrackingSearchModal from "@/features/auth/components/TrackingSearchModal";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import IncomingShipmentCard from "@/features/dashboard/components/IncomingShipmentCard";
import MyShipmentCard from "@/features/dashboard/components/MyShipmentCard";
import TrackingShipmentPanel from "@/features/dashboard/components/TrackingShipmentPanel";

import { dashboardData } from "../helper/data";

export default function UserDashboardPage() {
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [query, setQuery] = useState("");
  const statistics = dashboardData.counts;
  const incomingShipments = dashboardData.incoming_shipments;
  const myShipments = dashboardData.my_shipments;

  const previewIncomingState = {
    isLoading: false,
    errorMessage: "",
  };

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
          count={statistics.active_outgoing}
          icon={Truck}
          variant="primary"
        />
        <MyStatsCard
          label="Kiriman Masuk Aktif"
          count={statistics.incoming_unfinished}
          icon={Inbox}
          variant="info"
        />
        <MyStatsCard
          label="Kiriman Saya Selesai"
          count={statistics.completed_total}
          icon={PackageCheck}
          variant="warning"
        />
        <MyStatsCard
          label="Total Kiriman Dibuat"
          count={statistics.total_created}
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
            ) : incomingShipments.length > 0 ? (
              <ul className="user-dashboard__incoming-list" aria-label="Daftar kiriman datang">
                {incomingShipments.map((shipment, index) => (
                  <li key={`${shipment.id}-${shipment.code}-${index}`}>
                    <IncomingShipmentCard shipment={shipment} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="user-dashboard__data-state" role="status">
                <strong>Belum ada kiriman datang</strong>
                <span>Kiriman yang ditujukan kepada Anda akan tampil di sini.</span>
              </div>
            )}
          </DashboardSection>

          <DashboardSection id="my-shipments-title" icon={Send} title="Kiriman Saya">
            {myShipments.length > 0 ? (
              <div className="user-dashboard__shipment-list">
                {myShipments.map((shipment) => (
                  <MyShipmentCard key={shipment.id} shipment={shipment} />
                ))}
              </div>
            ) : (
              <div className="user-dashboard__data-state" role="status">
                <strong>Belum ada kiriman</strong>
                <span>Kiriman yang Anda buat akan tampil di sini.</span>
              </div>
            )}
          </DashboardSection>
        </div>

        <div className="user-dashboard__right-column">
          <DashboardSection id="tracking-shipment-title" title="Tracking Shipment">
            <TrackingShipmentPanel trackingPanel={dashboardData.tracking_panel} />
          </DashboardSection>
        </div>
      </div>

      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
