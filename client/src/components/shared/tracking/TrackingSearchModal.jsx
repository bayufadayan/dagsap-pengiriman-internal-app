import "./TrackingSearchModal.css";

import {
  Box,
  Camera,
  CircleCheck,
  Clock3,
  FileText,
  MapPin,
  Package,
  Route,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

import { getShipmentTrackingByCode } from "@/features/tracking/api/trackingApi";
import formatCreatedAt from "@/utils/formatCreatedAt";

import TrackingSearchForm from "./TrackingSearchForm";

const STATUS_LABELS = {
  pending: "Menunggu diproses",
  driver_assigned: "Driver ditugaskan",
  in_transit: "Dalam perjalanan",
  delivered: "Sudah diterima",
  completed: "Selesai",
  partial: "Diterima sebagian",
  cancelled: "Dibatalkan",
};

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
  const proofTotal = trackingData?.delivery_proofs?.total ?? 0;

  const statusLabel =
    STATUS_LABELS[shipment?.status] ?? shipment?.status?.replaceAll("_", " ") ?? "-";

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
              <span>{errorMessage}, silakan periksa kembali kode pengiriman.</span>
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
            <section className="tracking-modal__highlight">
              <span className={`tracking-modal__status tracking-modal__status--${shipment.status}`}>
                {statusLabel}
              </span>

              <div className="tracking-modal__shipment">
                <span className="tracking-modal__shipment-icon" aria-hidden="true">
                  {shipment.shipment_category === "document" ? (
                    <FileText size={30} />
                  ) : (
                    <Package size={30} />
                  )}
                </span>

                <div className="tracking-modal__shipment-copy">
                  <small>{shipment.shipment_category === "document" ? "Dokumen" : "Barang"}</small>

                  <h3>{shipment.code}</h3>

                  <span>{shipment.item_count} item</span>
                </div>
              </div>

              <dl className="tracking-modal__people">
                <div>
                  <dt>Dari</dt>

                  <dd>
                    <strong>{shipment.sender_name ?? "-"}</strong>

                    <span>
                      <MapPin size={14} aria-hidden="true" />
                      {shipment.origin_location ?? "-"}
                    </span>
                  </dd>
                </div>

                <div>
                  <dt>Kepada</dt>

                  <dd>
                    <strong>{shipment.recipient_name ?? "-"}</strong>

                    {shipment.recipient_alias && <small>{shipment.recipient_alias}</small>}

                    <span>
                      <MapPin size={14} aria-hidden="true" />
                      {shipment.destination_location ?? "-"}
                    </span>
                  </dd>
                </div>
              </dl>

              {shipment.notes && (
                <div className="tracking-modal__notes">
                  <span>Catatan pengiriman</span>
                  <p>{shipment.notes}</p>
                </div>
              )}

              <dl className="tracking-modal__people">
                <div>
                  <dt>Dari</dt>

                  <dd>
                    <strong>{shipment.sender_name ?? "-"}</strong>

                    <span>
                      <MapPin size={14} aria-hidden="true" />
                      {shipment.origin_location ?? "-"}
                    </span>
                  </dd>
                </div>

                <div>
                  <dt>Kepada</dt>

                  <dd>
                    <strong>{shipment.recipient_name ?? "-"}</strong>

                    {shipment.recipient_alias && <small>{shipment.recipient_alias}</small>}

                    <span>
                      <MapPin size={14} aria-hidden="true" />
                      {shipment.destination_location ?? "-"}
                    </span>
                  </dd>
                </div>
              </dl>
            </section>

            {route.length > 0 && (
              <section className="tracking-modal__section">
                <header className="tracking-modal__section-header">
                  <MapPin size={19} aria-hidden="true" />

                  <div>
                    <h3>Perjalanan kiriman</h3>
                    <p>Posisi kiriman dari lokasi asal hingga tujuan.</p>
                  </div>
                </header>

                <ol className="tracking-modal__route">
                  {route.map((stop, index) => (
                    <li
                      key={`${stop.location_id}-${index}`}
                      className={`tracking-modal__route-item tracking-modal__route-item--${stop.status}`}
                      data-line={stop.line ?? ""}
                    >
                      <span className="tracking-modal__route-node" aria-hidden="true">
                        {stop.status === "passed" || stop.status === "current" ? (
                          <CircleCheck size={18} />
                        ) : (
                          <MapPin size={18} />
                        )}
                      </span>

                      <div className="tracking-modal__route-copy">
                        <small>{stop.label}</small>
                        <strong>{stop.place}</strong>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {tracking.length > 0 && (
              <section className="tracking-modal__section">
                <h3 className="tracking-modal__activity-title">Riwayat aktivitas</h3>

                <ol className="tracking-modal__timeline">
                  {tracking.map((event, index) => (
                    <li
                      key={event.id ?? `${event.event_type}-${index}`}
                      className={`tracking-modal__timeline-item tracking-modal__timeline-item--${event.status}`}
                    >
                      <span className="tracking-modal__timeline-icon" aria-hidden="true">
                        {event.status === "suggestion" ? (
                          <span />
                        ) : event.status === "latest" ? (
                          <span />
                        ) : (
                          <span />
                        )}
                      </span>

                      <div
                        className={`tracking-modal__timeline-content ${
                          event.status === "latest"
                            ? "tracking-modal__timeline-content--latest"
                            : ""
                        }`}
                      >
                        {event.status === "suggestion" && (
                          <span className="tracking-modal__next-label">Tahap berikutnya</span>
                        )}

                        <div className="tracking-modal__timeline-heading">
                          <strong>{event.title}</strong>

                          {event.created_at && (
                            <time dateTime={event.created_at}>
                              {formatCreatedAt(event.created_at)}
                            </time>
                          )}
                        </div>

                        {event.description && <p>{event.description}</p>}

                        {event.actor && event.status !== "suggestion" && (
                          <small>Oleh {event.actor}</small>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="tracking-modal__section">
              <header className="tracking-modal__section-header">
                <Route size={19} aria-hidden="true" />

                <div>
                  <h3>Riwayat perjalanan</h3>
                  <p>Box, trip driver, dan bukti penerimaan kiriman.</p>
                </div>
              </header>

              <div className="tracking-modal__history-grid">
                <article className="tracking-modal__history-card">
                  <header>
                    <Box size={18} aria-hidden="true" />

                    <div>
                      <strong>Box</strong>
                      <span>{boxes.length} riwayat</span>
                    </div>
                  </header>

                  {boxes.length > 0 ? (
                    <div className="tracking-modal__history-list">
                      {boxes.map((box, index) => (
                        <div key={`${box.code}-${index}`}>
                          <strong>{box.code}</strong>
                          <span>{box.name ?? "-"}</span>
                          <small>{box.status}</small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>Belum ada riwayat box.</p>
                  )}
                </article>

                <article className="tracking-modal__history-card">
                  <header>
                    <Truck size={18} aria-hidden="true" />

                    <div>
                      <strong>Trip driver</strong>
                      <span>{trips.length} riwayat</span>
                    </div>
                  </header>

                  {trips.length > 0 ? (
                    <div className="tracking-modal__history-list">
                      {trips.map((trip, index) => (
                        <div key={`${trip.code}-${index}`}>
                          <strong>{trip.name}</strong>

                          {trip.driver && <span>Driver: {trip.driver.name}</span>}

                          <small>{trip.status}</small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>Belum ada perjalanan driver.</p>
                  )}
                </article>

                <article className="tracking-modal__history-card">
                  <header>
                    <Camera size={18} aria-hidden="true" />

                    <div>
                      <strong>Bukti penerimaan</strong>
                      <span>{proofTotal} bukti</span>
                    </div>
                  </header>

                  {proofs.length > 0 ? (
                    <div className="tracking-modal__proof-list">
                      {proofs.map((proof, index) => (
                        <a
                          className="tracking-modal__proof"
                          key={proof.id}
                          href={proof.file_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={proof.file_url}
                            alt={`Bukti penerimaan ${index + 1}`}
                            loading="lazy"
                          />

                          <div>
                            <strong>Bukti {index + 1}</strong>

                            {proof.uploaded_by && <span>Diunggah oleh {proof.uploaded_by}</span>}

                            {proof.notes && <small>{proof.notes}</small>}
                          </div>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p>Belum ada bukti penerimaan.</p>
                  )}
                </article>
              </div>
            </section>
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
