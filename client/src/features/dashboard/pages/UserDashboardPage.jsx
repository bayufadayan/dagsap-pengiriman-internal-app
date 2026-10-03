import "./UserDashboardPage.css";

import { Inbox, MapPinned, PackageCheck, PackagePlus, Truck } from "lucide-react";
import { useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import TrackingSearchModal from "@/features/auth/components/TrackingSearchModal";

const previewStatistics = {
  active_outgoing: 3,
  incoming_unfinished: 2,
  completed_total: 18,
  total_created: 24,
};

export default function UserDashboardPage() {
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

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
          label=""
          placeholder="Cari kode atau penerima"
          className="user-dashboard__search-button"
        />
        <MyButton color="red" className="user-dashboard__create-button" to="/preview">
          <PackagePlus size={20} aria-hidden="true" /> Buat Pengiriman
        </MyButton>
      </section>

      <div className="user-dashboard__columns">
        <div className="user-dashboard__left-column"></div>

        <div className="user-dashboard__right-column"></div>
      </div>

      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
