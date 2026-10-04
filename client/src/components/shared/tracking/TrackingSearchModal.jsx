import "./TrackingSearchModal.css";

import { Clock3, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

import { getStatusDetails } from "@/features/dashboard/helper/userDashboardHelper";
import { getShipmentTrackingByCode } from "@/features/tracking/api/trackingApi";

import ShipmentDetail from "./ShipmentDetail";
import ShipmentJourneyHistory from "./ShipmentJourneyHistory";
import ShipmentRoute from "./ShipmentRoute";
import ShipmentTracking from "./ShipmentTracking";
import TrackingSearchForm from "./TrackingSearchForm";

export default function TrackingSearchModal({ initialCode = "", onClose }) {
  const [trackingData, setTrackingData] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(initialCode));
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSearch(code) {
    try {
      setIsLoading(true);
      setErrorMessage("");
      setTrackingData(null);

      const data = await getShipmentTrackingByCode(code);
      setTrackingData(data);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ?? "Pengiriman gagal dicari. Silakan coba lagi.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!initialCode) {
      return;
    }

    let isCancelled = false;

    async function loadInitialTracking() {
      try {
        const data = await getShipmentTrackingByCode(initialCode);

        if (!isCancelled) {
          setTrackingData(data);
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(
            error.response?.data?.message ?? "Pengiriman gagal dicari. Silakan coba lagi.",
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadInitialTracking();

    return () => {
      isCancelled = true;
    };
  }, [initialCode]);

  const shipment = trackingData?.shipment;
  const route = trackingData?.route ?? [];
  const tracking = [...(trackingData?.tracking ?? [])].reverse();
  const boxes = trackingData?.box_history?.boxes ?? [];
  const trips = trackingData?.trip_history?.trips ?? [];
  const proofs = trackingData?.delivery_proofs?.proofs ?? [];
  const proofTotal = trackingData?.delivery_proofs?.total ?? proofs.length;
  const statusLabel =
    getStatusDetails(shipment?.status).label ?? shipment?.status?.replaceAll("_", " ") ?? "-";

  return (
    <Modal
      show
      onHide={onClose}
      centered
      scrollable
      size="lg"
      className="tracking-modal"
      aria-labelledby="tracking-modal-title"
    >
      <Modal.Header closeButton closeLabel="Tutup pencarian">
        <div>
          <Modal.Title id="tracking-modal-title" as="h2">
            Lacak kiriman
          </Modal.Title>
          <p className="tracking-modal__subtitle">
            Cari perjalanan dan status terbaru kiriman menggunakan kode pengiriman.
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <TrackingSearchForm
          initialCode={initialCode}
          onSearch={handleSearch}
          isLoading={isLoading}
        />

        {isLoading && (
          <div className="tracking-modal__state" role="status" aria-live="polite">
            <Clock3 size={22} aria-hidden="true" />
            <div>
              <strong>Mencari kiriman</strong>
              <span>Informasi pengiriman sedang disiapkan.</span>
            </div>
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="tracking-modal__state tracking-modal__state--error" role="alert">
            <Package size={22} aria-hidden="true" />
            <div>
              <strong>Kiriman tidak dapat ditemukan</strong>
              <span>{errorMessage} Periksa kembali kode pengiriman.</span>
            </div>
          </div>
        )}

        {!isLoading && !errorMessage && !trackingData && (
          <div className="tracking-modal__state">
            <Package size={22} aria-hidden="true" />
            <div>
              <strong>Masukkan kode pengiriman</strong>
              <span>Status dan perjalanan kiriman akan ditampilkan di sini.</span>
            </div>
          </div>
        )}

        {!isLoading && trackingData && shipment && (
          <div className="tracking-modal__result">
            <ShipmentDetail shipment={shipment} statusLabel={statusLabel} />
            <ShipmentRoute
              stops={route}
              headingId="tracking-modal-route-title"
              description="Posisi kiriman dari lokasi asal hingga tujuan."
              headingAs="h3"
            />
            <ShipmentTracking
              events={tracking}
              headingId="tracking-modal-activity-title"
              actorPrefix="Oleh "
              headingAs="h3"
              eventHeadingAs="h4"
            />
            <ShipmentJourneyHistory
              boxes={boxes}
              trips={trips}
              proofs={proofs}
              proofTotal={proofTotal}
              headingAs="h3"
              cardHeadingAs="h4"
            />
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button className="tracking-modal__close" type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
