import "./CourierDashboard.css";

import { CheckCircle2, ClipboardList, MapPin, PackageCheck, PackageSearch, Search } from "lucide-react";
import { useEffect, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import CourierActiveDeliverySection from "@/features/dashboard/components/courier/CourierActiveDeliverySection";
import CourierRequestCard from "@/features/dashboard/components/courier/CourierRequestCard";
import CourierStatsRow from "@/features/dashboard/components/courier/CourierStatsRow";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import { groupCourierShipmentsByRecipient } from "@/features/dashboard/helper/courierDashboardHelper";

import { getCourierDashboard } from "../api/courierDashboardApi";

export default function CourierDashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const data = await getCourierDashboard({ signal: controller.signal });

        if (!controller.signal.aborted) {
          setDashboardData(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error.response?.data?.message ?? "Dashboard kurir gagal dimuat. Silakan coba lagi.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [retryCount]);

  const shipments = dashboardData?.shipments ?? [];
  const counts = dashboardData?.counts;
  const pendingShipments = shipments.filter(
    (shipment) => shipment.bagStatus === "assigned" || shipment.bagStatus === "accepted",
  );
  const deliveringShipments = shipments.filter(
    (shipment) => shipment.bagStatus === "delivering",
  );
  const deliveredShipments = shipments.filter(
    (shipment) => shipment.bagStatus === "delivered",
  );
  const normalizedQuery = query.trim().toLowerCase();
  const filteredPendingShipments = normalizedQuery
    ? pendingShipments.filter((shipment) =>
        [
          shipment.code,
          shipment.sender?.name,
          shipment.recipient?.name,
          shipment.recipient?.alias,
          shipment.destinationLocation?.name,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedQuery)),
      )
    : pendingShipments;
  const requestGroups = groupCourierShipmentsByRecipient(filteredPendingShipments);
  const activeGroups = groupCourierShipmentsByRecipient(deliveringShipments);

  return (
    <div className="courier-dashboard">
      <PageHeader
        title="Dashboard Courier"
        description={
          <span className="courier-dashboard__header-description">
            <span>
              <MapPin size={15} aria-hidden="true" />
              {dashboardData?.location?.name ?? "Lokasi kurir"}
            </span>
          </span>
        }
        action={
          <button
            type="button"
            className="courier-dashboard__track-button"
            aria-haspopup="dialog"
            onClick={() => setIsTrackingOpen(true)}
          >
            <PackageSearch size={18} aria-hidden="true" />
            Lacak pengiriman
          </button>
        }
      />

      {isLoading ? (
        <div className="courier-dashboard__state" role="status">
          <ClipboardList size={25} aria-hidden="true" />
          <div>
            <strong>Memuat dashboard kurir</strong>
            <span>Memeriksa kiriman yang ditugaskan dan sedang diantar.</span>
          </div>
        </div>
      ) : errorMessage ? (
        <div className="courier-dashboard__state courier-dashboard__state--error" role="alert">
          <ClipboardList size={25} aria-hidden="true" />
          <div>
            <strong>Dashboard kurir tidak dapat dimuat</strong>
            <span>{errorMessage}</span>
          </div>
          <button type="button" onClick={() => setRetryCount((current) => current + 1)}>
            Coba lagi
          </button>
        </div>
      ) : (
        <>
          <CourierStatsRow
            assignedTotal={(counts?.assigned ?? 0) + (counts?.accepted ?? 0)}
            deliveringTotal={counts?.delivering ?? 0}
            deliveredTotal={counts?.delivered_today ?? 0}
          />

          <div className="courier-dashboard__sections">
            <CourierActiveDeliverySection groups={activeGroups} />

            <DashboardSection
              id="courier-request-title"
              icon={ClipboardList}
              title="Permintaan Pengantaran"
              action={
                <span className="courier-dashboard__section-count">
                  {pendingShipments.length} shipment
                </span>
              }
            >
              <label className="courier-dashboard__search">
                <span className="visually-hidden">Cari permintaan pengantaran</span>
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  placeholder="Cari kode, pengirim, atau penerima..."
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <p className="courier-dashboard__status-summary">
                {counts?.assigned ?? 0} belum diterima · {counts?.accepted ?? 0} siap diantar
              </p>

              {requestGroups.length > 0 ? (
                <div className="courier-request-grid">
                  {requestGroups.map((group) => (
                    <CourierRequestCard key={group.key} group={group} />
                  ))}
                </div>
              ) : (
                <div className="courier-dashboard__empty" role="status">
                  <PackageCheck size={25} aria-hidden="true" />
                  <strong>
                    {query
                      ? "Permintaan yang dicari tidak ditemukan"
                      : "Belum ada permintaan pengantaran"}
                  </strong>
                  <span>
                    {query
                      ? "Coba gunakan kode atau nama yang berbeda."
                      : "Titipan shipment dari PIC akan muncul di bagian ini."}
                  </span>
                </div>
              )}
            </DashboardSection>

            <DashboardSection
              id="courier-completed-title"
              icon={CheckCircle2}
              title="Selesai Hari Ini"
              action={
                <span className="courier-dashboard__section-count">
                  {deliveredShipments.length} shipment
                </span>
              }
            >
              {deliveredShipments.length > 0 ? (
                <div className="courier-completed-list">
                  {deliveredShipments.map((shipment) => (
                    <article key={shipment.id}>
                      <span aria-hidden="true">
                        <CheckCircle2 size={18} />
                      </span>
                      <div>
                        <strong>{shipment.code}</strong>
                        <small>{shipment.recipient?.name ?? "Penerima tanpa akun"}</small>
                        {shipment.deliveryProofUrl ? (
                          <a
                            href={shipment.deliveryProofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Lihat bukti penerimaan ${shipment.code}`}
                          >
                            Lihat foto bukti
                          </a>
                        ) : (
                          <small>Bukti foto belum tersedia</small>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="courier-dashboard__empty" role="status">
                  <CheckCircle2 size={25} aria-hidden="true" />
                  <strong>Belum ada pengantaran selesai hari ini</strong>
                  <span>Shipment selesai akan tampil setelah bukti penerimaan disimpan.</span>
                </div>
              )}
            </DashboardSection>
          </div>
        </>
      )}

      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
