import "./CourierDashboard.css";

import { CheckCircle2, ClipboardList, MapPin, PackageCheck, PackagePlus, PackageSearch, Search } from "lucide-react";
import { useEffect, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import useToast from "@/components/ui/toast/useToast";
import CourierActiveDeliverySection from "@/features/dashboard/components/courier/CourierActiveDeliverySection";
import CourierDeliveryProofModal from "@/features/dashboard/components/courier/CourierDeliveryProofModal";
import CourierManualTakeModal from "@/features/dashboard/components/courier/CourierManualTakeModal";
import CourierRequestCard from "@/features/dashboard/components/courier/CourierRequestCard";
import CourierStartDeliveryModal from "@/features/dashboard/components/courier/CourierStartDeliveryModal";
import CourierStatsRow from "@/features/dashboard/components/courier/CourierStatsRow";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import { groupCourierShipmentsByRecipient } from "@/features/dashboard/helper/courierDashboardHelper";

import { getCourierDashboard } from "../api/courierDashboardApi";
import {
  acceptCourierShipment,
  deliverCourierShipment,
  manualTakeCourierShipments,
  startCourierShipmentDelivery,
} from "../api/courierWorkflowApi";

export default function CourierDashboardPage() {
  const { showToast } = useToast();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const data = await getCourierDashboard({ signal: controller.signal });
        if (!controller.signal.aborted) setDashboardData(data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(error.response?.data?.message ?? "Dashboard kurir gagal dimuat. Silakan coba lagi.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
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
  const deliveringShipments = shipments.filter((shipment) => shipment.bagStatus === "delivering");
  const deliveredShipments = shipments.filter((shipment) => shipment.bagStatus === "delivered");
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

  function openModal(type, group = null) {
    setSelectedGroup(group);
    setSubmitError("");
    setActiveModal(type);
  }

  function closeModal() {
    if (isSubmitting) return;
    setActiveModal(null);
    setSelectedGroup(null);
    setSubmitError("");
  }

  async function handleManualTake(ids) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const result = await manualTakeCourierShipments(ids);
      showToast({ message: `${result?.accepted_count ?? ids.length} kiriman berhasil diambil.`, variant: "success" });
      setActiveModal(null);
      setSelectedGroup(null);
      setRetryCount((current) => current + 1);
    } catch (error) {
      setSubmitError(error.response?.data?.message ?? "Gagal mengambil kiriman. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleBatchAction(action, ids, photo = null, notes = "") {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError("");
    let successCount = 0;
    const failures = [];

    for (const id of ids) {
      try {
        if (action === "accept") await acceptCourierShipment(id);
        if (action === "start") await startCourierShipmentDelivery(id);
        if (action === "deliver") await deliverCourierShipment(id, photo, notes);
        successCount += 1;
      } catch (error) {
        const code = selectedGroup?.shipments.find((shipment) => shipment.id === id)?.code ?? id;
        failures.push(`${code}: ${error.response?.data?.message ?? "Gagal diproses"}`);
      }
    }

    if (successCount > 0) setRetryCount((current) => current + 1);
    if (failures.length > 0) {
      const message = `${successCount} dari ${ids.length} berhasil. Gagal: ${failures.slice(0, 2).join("; ")}${failures.length > 2 ? ` (+${failures.length - 2} lainnya)` : ""}`;
      showToast({ message, variant: "error" });
      setSubmitError(message);
    } else {
      const actionLabel = action === "accept" ? "diterima" : action === "start" ? "mulai diantar" : "diserahkan";
      showToast({ message: `${successCount} kiriman berhasil ${actionLabel}.`, variant: "success" });
    }
    if (successCount > 0) {
      setActiveModal(null);
      setSelectedGroup(null);
    }
    setIsSubmitting(false);
  }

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
            <CourierActiveDeliverySection groups={activeGroups} onProof={(group) => openModal("proof", group)} />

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
              <div className="courier-dashboard__request-tools">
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
                <button type="button" className="courier-dashboard__manual-button" onClick={() => openModal("manual")}>
                  <PackagePlus size={17} aria-hidden="true" />
                  Ambil manual
                </button>
              </div>
              <p className="courier-dashboard__status-summary">
                {counts?.assigned ?? 0} belum diterima · {counts?.accepted ?? 0} siap diantar
              </p>

              {requestGroups.length > 0 ? (
                <div className="courier-request-grid">
                  {requestGroups.map((group) => (
                    <CourierRequestCard key={group.key} group={group} onSelect={(item) => openModal("request", item)} />
                  ))}
                </div>
              ) : (
                <div className="courier-dashboard__empty" role="status">
                  <PackageCheck size={25} aria-hidden="true" />
                  <strong>
                    {query ? "Permintaan yang dicari tidak ditemukan" : "Belum ada permintaan pengantaran"}
                  </strong>
                  <span>
                    {query ? "Coba gunakan kode atau nama yang berbeda." : "Titipan shipment dari PIC atau ambil manual akan muncul di bagian ini."}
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
                      <span aria-hidden="true"><CheckCircle2 size={18} /></span>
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

      {activeModal === "request" && selectedGroup && (
        <CourierStartDeliveryModal
          group={selectedGroup}
          onClose={closeModal}
          onSubmit={(action, ids) => handleBatchAction(action, ids)}
          isSubmitting={isSubmitting}
          errorMessage={submitError}
        />
      )}
      {activeModal === "manual" && (
        <CourierManualTakeModal
          onClose={closeModal}
          onSubmit={handleManualTake}
          isSubmitting={isSubmitting}
          errorMessage={submitError}
        />
      )}
      {activeModal === "proof" && selectedGroup && (
        <CourierDeliveryProofModal
          group={selectedGroup}
          onClose={closeModal}
          onSubmit={(ids, photo, notes) => handleBatchAction("deliver", ids, photo, notes)}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      )}
      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
