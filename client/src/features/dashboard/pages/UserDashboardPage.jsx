import "./UserDashboardPage.css";

import {
  CircleAlert,
  Inbox,
  MapPinned,
  PackageCheck,
  PackagePlus,
  Send,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";

import useCreateShipmentModal from "@/components/shared/create-shipment-modal/context/useCreateShipmentModal";
import PageHeader from "@/components/shared/page-header/PageHeader";
import SearchShipmentModal from "@/components/shared/search-shipment-modal/SearchShipmentModal";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";
import MyStatsCard from "@/components/ui/MyStatsCard";
import DashboardLoadingSkeleton from "@/features/dashboard/components/DashboardLoadingSkeleton";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import IncomingShipmentCard from "@/features/dashboard/components/IncomingShipmentCard";
import MyShipmentCard from "@/features/dashboard/components/MyShipmentCard";
import TrackingShipmentPanel from "@/features/dashboard/components/TrackingShipmentPanel";

import { getUserDashboard } from "../api/dashboardApi";

export default function UserDashboardPage() {
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isSearchShipmentOpen, setIsSearchShipmentOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const { openCreateShipmentModal } = useCreateShipmentModal();
  const myShipments = dashboardData?.my_shipments ?? [];
  const incomingShipments = dashboardData?.incoming_shipments ?? [];
  const trackingPanel = dashboardData?.tracking_panel;
  const counts = dashboardData?.counts;

  useEffect(() => {
    let isCancelled = false;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const data = await getUserDashboard();

        if (!isCancelled) {
          setDashboardData(data);
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(error.response?.data?.message ?? "Dashboard gagal dimuat.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      isCancelled = true;
    };
  }, []);

  function handleSearchFocus() {
    setIsSearchShipmentOpen(true);
  }

  function handleSearchClose() {
    setIsSearchShipmentOpen(false);
  }

  return (
    <div className="user-dashboard">
      <PageHeader
        title="Dashboard"
        description="Ringkasan pengiriman dan aktivitas terbaru Anda."
        action={
          <button
            className="user-dashboard__track-button hide"
            type="button"
            onClick={() => setIsTrackingOpen(true)}
            aria-haspopup="dialog"
          >
            <MapPinned size={17} aria-hidden="true" />
            <span>Lacak pengiriman</span>
          </button>
        }
      />

      {isLoading ? (
        <DashboardLoadingSkeleton />
      ) : errorMessage ? (
        <div
          className="user-dashboard__data-state user-dashboard__data-state--error user-dashboard__dashboard-error"
          role="alert"
        >
          <span className="user-dashboard__data-state-icon" aria-hidden="true">
            <CircleAlert size={22} />
          </span>

          <div className="user-dashboard__data-state-copy">
            <strong>Dashboard tidak dapat dimuat</strong>
            <span>{errorMessage}</span>
            <small>
              Data statistik, kiriman, dan tracking belum tersedia. Periksa koneksi Anda.
            </small>
          </div>

          <button type="button" onClick={() => window.location.reload()}>
            Coba lagi
          </button>
        </div>
      ) : (
        <>
          <section className="user-dashboard__stats" aria-label="Ringkasan pengiriman">
            <MyStatsCard
              label="Kiriman Saya Aktif"
              count={counts?.active_outgoing ?? "-"}
              icon={Truck}
              variant="primary"
            />
            <MyStatsCard
              label="Kiriman Masuk Aktif"
              count={counts?.incoming_unfinished ?? "-"}
              icon={Inbox}
              variant="info"
            />
            <MyStatsCard
              label="Kiriman Saya Selesai"
              count={counts?.completed_total ?? "-"}
              icon={PackageCheck}
              variant="warning"
            />
            <MyStatsCard
              label="Total Kiriman Dibuat"
              count={counts?.total_created ?? "-"}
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
              value=""
              readOnly
              onFocus={handleSearchFocus}
              aria-haspopup="dialog"
            />

            <MyButton
              color="red"
              className="user-dashboard__create-button"
              to="/preview"
              onClick={() =>
                openCreateShipmentModal({
                  source: "dashboard-user",
                })
              }
            >
              <PackagePlus size={20} aria-hidden="true" /> Buat Pengiriman
            </MyButton>

            <button
              className="user-dashboard__track-button hide-dekstop"
              type="button"
              onClick={() => setIsTrackingOpen(true)}
              aria-haspopup="dialog"
            >
              <MapPinned size={17} aria-hidden="true" />
              <span>Lacak pengiriman</span>
            </button>
          </section>

          <div className="user-dashboard__columns">
            <div className="user-dashboard__left-column">
              <DashboardSection id="incoming-shipments-title" icon={Inbox} title="Kiriman Datang">
                {incomingShipments.length > 0 ? (
                  <ul className="user-dashboard__incoming-list" aria-label="Daftar kiriman datang">
                    {incomingShipments.map((shipment, index) => (
                      <li key={`${shipment.id}-${shipment.code}-${index}`}>
                        <IncomingShipmentCard shipment={shipment} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div
                    className="user-dashboard__data-state user-dashboard__data-state--empty"
                    role="status"
                  >
                    <span className="user-dashboard__data-state-icon" aria-hidden="true">
                      <Inbox size={22} />
                    </span>

                    <div className="user-dashboard__data-state-copy">
                      <strong>Belum ada kiriman yang menuju Anda</strong>
                      <span>
                        Kiriman masuk baru akan muncul di sini setelah dibuat oleh pengirim.
                      </span>
                    </div>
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
                  <div
                    className="user-dashboard__data-state user-dashboard__data-state--empty"
                    role="status"
                  >
                    <span className="user-dashboard__data-state-icon" aria-hidden="true">
                      <Send size={22} />
                    </span>

                    <div className="user-dashboard__data-state-copy">
                      <strong>Anda belum membuat kiriman</strong>
                      <span>
                        Status dan detail kiriman Anda akan tampil di sini setelah dibuat.
                      </span>
                    </div>
                  </div>
                )}
              </DashboardSection>
            </div>

            <div className="user-dashboard__right-column">
              <DashboardSection id="tracking-shipment-title" title="Tracking Shipment">
                <TrackingShipmentPanel trackingPanel={trackingPanel} />
              </DashboardSection>
            </div>
          </div>
        </>
      )}

      {isSearchShipmentOpen && <SearchShipmentModal onClose={handleSearchClose} />}

      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
