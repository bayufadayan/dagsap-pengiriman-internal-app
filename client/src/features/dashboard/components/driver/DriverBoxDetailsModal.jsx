import "../DashboardModal.css";
import "./DriverBoxDetailsModal.css";

import { Camera, CircleAlert, LoaderCircle, MapPin, Package, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

import { getDriverBoxShipments } from "../../api/driverDashboardApi";

export default function DriverBoxDetailsModal({ box, mode, onClose }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(mode === "shipments");
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const showsProof = mode === "proof";
  const displayedBox = data?.box ?? box;
  const shipments = Array.isArray(data?.shipments) ? data.shipments : [];

  useEffect(() => {
    if (!box?.id || showsProof) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadShipments() {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const activeOnly = box.dashboard_status !== "completed";
        const response = await getDriverBoxShipments(box.id, activeOnly, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setData(response);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error.response?.data?.message ?? "Daftar shipment box gagal dimuat. Coba lagi.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadShipments();

    return () => controller.abort();
  }, [box?.id, box?.dashboard_status, retryCount, showsProof]);

  if (!box) {
    return null;
  }

  return (
    <Modal
      show
      centered
      scrollable
      onHide={onClose}
      className="dashboard-modal driver-box-details-modal"
      aria-labelledby="driver-box-details-title"
    >
      <Modal.Header closeButton closeLabel="Tutup detail box">
        <div>
          <Modal.Title id="driver-box-details-title" as="h2">
            {showsProof ? "Bukti foto" : "Daftar kiriman"}
          </Modal.Title>
          <p>
            {box.name} · {box.code}
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        {showsProof ? (
          box.delivery_proof_url ? (
            <div className="driver-box-details-modal__proof">
              <p>Bukti penerimaan yang tersedia dari salah satu shipment box ini.</p>
              <a href={box.delivery_proof_url} target="_blank" rel="noopener noreferrer">
                <img src={box.delivery_proof_url} alt={`Bukti penerimaan ${box.code}`} />
                <span>Lihat foto ukuran penuh</span>
              </a>
            </div>
          ) : (
            <div className="driver-box-details-modal__empty" role="status">
              <Camera size={28} aria-hidden="true" />
              <strong>Bukti foto belum tersedia</strong>
              <span>URL bukti foto belum tersedia pada ringkasan box ini.</span>
            </div>
          )
        ) : (
          <>
            <div className="driver-box-details-modal__route">
              <span>
                <MapPin size={15} aria-hidden="true" />
                Asal: <strong>{displayedBox?.location?.name ?? box.location?.name ?? "-"}</strong>
              </span>
              <span>
                <MapPin size={15} aria-hidden="true" />
                Tujuan:{" "}
                <strong>
                  {displayedBox?.destination_location?.name ??
                    box.destination_location?.name ??
                    "-"}
                </strong>
              </span>
            </div>

            {isLoading ? (
              <div className="driver-box-details-modal__empty" role="status">
                <LoaderCircle
                  className="driver-box-details-modal__spinner"
                  size={28}
                  aria-hidden="true"
                />
                <strong>Memuat isi box</strong>
                <span>Daftar shipment sedang diambil.</span>
              </div>
            ) : errorMessage ? (
              <div
                className="driver-box-details-modal__empty driver-box-details-modal__empty--error"
                role="alert"
              >
                <CircleAlert size={28} aria-hidden="true" />
                <strong>Isi box tidak dapat dimuat</strong>
                <span>{errorMessage}</span>
                <button type="button" onClick={() => setRetryCount((current) => current + 1)}>
                  <RefreshCw size={15} aria-hidden="true" />
                  Coba lagi
                </button>
              </div>
            ) : shipments.length > 0 ? (
              <ul className="driver-box-details-modal__list">
                {shipments.map((shipment) => (
                  <li key={shipment.id}>
                    <span aria-hidden="true">
                      <Package size={17} />
                    </span>
                    <div>
                      <strong>{shipment.code}</strong>
                      <small>
                        {shipment.sender?.name ?? "Pengirim tidak tersedia"} →{" "}
                        {shipment.recipient?.name ?? "Penerima tidak tersedia"}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="driver-box-details-modal__empty" role="status">
                <Package size={28} aria-hidden="true" />
                <strong>Belum ada shipment</strong>
                <span>Tidak ada shipment yang tercatat untuk box ini.</span>
              </div>
            )}
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
