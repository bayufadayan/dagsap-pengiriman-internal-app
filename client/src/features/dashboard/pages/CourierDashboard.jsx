import "./CourierDashboard.css";

import {
  CheckCircle2,
  ClipboardList,
  MapPin,
  PackageCheck,
  PackageSearch,
  Search,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import TrackingSearchModal from "@/components/shared/tracking/TrackingSearchModal";
import CourierActiveDeliverySection from "@/features/dashboard/components/courier/CourierActiveDeliverySection";
import CourierDeliveryProofModal from "@/features/dashboard/components/courier/CourierDeliveryProofModal";
import CourierRequestCard from "@/features/dashboard/components/courier/CourierRequestCard";
import CourierStartDeliveryModal from "@/features/dashboard/components/courier/CourierStartDeliveryModal";
import CourierStatsRow from "@/features/dashboard/components/courier/CourierStatsRow";
import DashboardSection from "@/features/dashboard/components/DashboardSection";
import { COURIER_DASHBOARD_DUMMY_DATA } from "@/features/dashboard/helper/courierDashboardDummy";
import { groupCourierShipmentsByRecipient } from "@/features/dashboard/helper/courierDashboardHelper";

export default function CourierDashboardPage() {
  const [dashboardState, setDashboardState] = useState({
    isLoading: false,
    errorMessage: "",
    shipments: COURIER_DASHBOARD_DUMMY_DATA.shipments,
  });
  const [query, setQuery] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [proofGroup, setProofGroup] = useState(null);
  const [notice, setNotice] = useState("");
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  function loadSimulationData() {
    try {
      setDashboardState({
        isLoading: false,
        errorMessage: "",
        shipments: COURIER_DASHBOARD_DUMMY_DATA.shipments,
      });
    } catch {
      setDashboardState({
        isLoading: false,
        errorMessage: "Data dashboard courier gagal disiapkan.",
        shipments: [],
      });
    }
  }

  const assignedShipments = dashboardState.shipments.filter(
    (shipment) => shipment.bagStatus === "assigned",
  );
  const deliveringShipments = dashboardState.shipments.filter(
    (shipment) => shipment.bagStatus === "delivering",
  );
  const deliveredShipments = dashboardState.shipments.filter(
    (shipment) => shipment.bagStatus === "delivered",
  );

  const filteredAssignedShipments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return assignedShipments;
    }

    return assignedShipments.filter((shipment) =>
      [
        shipment.code,
        shipment.sender.name,
        shipment.recipient?.name,
        shipment.destinationLocation?.name,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [assignedShipments, query]);

  const requestGroups = groupCourierShipmentsByRecipient(filteredAssignedShipments);
  const activeGroups = groupCourierShipmentsByRecipient(deliveringShipments);

  function handleStartDelivery(shipmentIds) {
    const selectedIdSet = new Set(shipmentIds);

    setDashboardState((current) => ({
      ...current,
      shipments: current.shipments.map((shipment) =>
        selectedIdSet.has(shipment.id)
          ? {
              ...shipment,
              bagStatus: "delivering",
              deliveringAt: new Date().toISOString(),
            }
          : shipment,
      ),
    }));
    setSelectedRequest(null);
    setNotice(
      shipmentIds.length +
        " shipment mulai diantar. Data ini hanya berubah pada simulasi dashboard.",
    );
  }

  function handleCompleteDelivery({ shipmentIds, proofFileName, notes, proofMode }) {
    const selectedIdSet = new Set(shipmentIds);

    setDashboardState((current) => ({
      ...current,
      shipments: current.shipments.map((shipment) =>
        selectedIdSet.has(shipment.id)
          ? {
              ...shipment,
              bagStatus: "delivered",
              deliveredAt: new Date().toISOString(),
              proofFileName,
              proofNotes: notes,
              proofMode,
            }
          : shipment,
      ),
    }));
    setProofGroup(null);
    setNotice(
      shipmentIds.length +
        " shipment ditandai selesai dengan bukti " +
        (proofMode === "group" ? "bersama." : "individual."),
    );
  }

  return (
    <div className="courier-dashboard">
      <PageHeader
        title="Dashboard Courier"
        description={
          <span className="courier-dashboard__header-description">
            <span>
              <MapPin size={15} aria-hidden="true" />
              {COURIER_DASHBOARD_DUMMY_DATA.location.name}
            </span>
            <span className="courier-dashboard__simulation-label">Data simulasi</span>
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

      {dashboardState.isLoading ? (
        <div className="courier-dashboard__state" role="status">
          <ClipboardList size={25} aria-hidden="true" />
          <div>
            <strong>Menyiapkan permintaan pengantaran</strong>
            <span>Shipment titipan courier sedang disusun berdasarkan penerima.</span>
          </div>
        </div>
      ) : dashboardState.errorMessage ? (
        <div className="courier-dashboard__state courier-dashboard__state--error" role="alert">
          <ClipboardList size={25} aria-hidden="true" />
          <div>
            <strong>Dashboard courier tidak dapat dimuat</strong>
            <span>{dashboardState.errorMessage}</span>
          </div>
          <button type="button" onClick={loadSimulationData}>
            Coba lagi
          </button>
        </div>
      ) : (
        <>
          <CourierStatsRow
            assignedTotal={assignedShipments.length}
            deliveringTotal={deliveringShipments.length}
            deliveredTotal={deliveredShipments.length}
          />

          {notice && (
            <div className="courier-dashboard__notice" role="status" aria-live="polite">
              <span>{notice}</span>
              <button
                type="button"
                aria-label="Tutup pemberitahuan"
                onClick={() => setNotice("")}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="courier-dashboard__sections">
            <CourierActiveDeliverySection
              groups={activeGroups}
              onAddProof={setProofGroup}
            />

            <DashboardSection
              id="courier-request-title"
              icon={ClipboardList}
              title="Permintaan Pengantaran"
              action={
                <span className="courier-dashboard__section-count">
                  {assignedShipments.length} shipment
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

              {requestGroups.length > 0 ? (
                <div className="courier-request-grid">
                  {requestGroups.map((group) => (
                    <CourierRequestCard
                      key={group.key}
                      group={group}
                      onOpen={setSelectedRequest}
                    />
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
                        <small>
                          {shipment.recipient?.name ?? "Penerima tanpa akun"} ·{" "}
                          {shipment.proofFileName ?? "Bukti belum tercatat"}
                        </small>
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

      {selectedRequest && (
        <CourierStartDeliveryModal
          group={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onStart={handleStartDelivery}
        />
      )}

      {proofGroup && (
        <CourierDeliveryProofModal
          group={proofGroup}
          onClose={() => setProofGroup(null)}
          onSubmit={handleCompleteDelivery}
        />
      )}

      {isTrackingOpen && (
        <TrackingSearchModal initialCode="" onClose={() => setIsTrackingOpen(false)} />
      )}
    </div>
  );
}
