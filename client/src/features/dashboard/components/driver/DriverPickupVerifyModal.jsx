import "../DashboardModal.css";
import "./DriverPickupModal.css";

import {
  ArrowLeft,
  Box,
  Camera,
  CheckCircle2,
  CircleAlert,
  ClipboardCheck,
  LoaderCircle,
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

import {
  createManualPickup,
  departDriverTrip,
  getDriverBoxShipments,
} from "../../api/driverDashboardApi";
import DriverPickupScanPanel from "./DriverPickupScanPanel";
import DriverPickupShipmentRow from "./DriverPickupShipmentRow";

export default function DriverPickupVerifyModal({
  box,
  type,
  destination,
  onBack,
  onClose,
  onTripCreated,
  onSuccess,
}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [selectedIds, setSelectedIds] = useState([]);
  const selectedIdsRef = useRef([]);
  const [mode, setMode] = useState("checklist");
  const [review, setReview] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("code");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdTripId, setCreatedTripId] = useState(null);
  const shipments = useMemo(() => (Array.isArray(data?.shipments) ? data.shipments : []), [data]);
  const pickedCount = selectedIds.length;
  const leftCount = Math.max(0, shipments.length - pickedCount);
  const tripDestination = type === "manual" ? destination : box.destination_location;

  useEffect(() => {
    const controller = new AbortController();

    async function loadShipments() {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const response = await getDriverBoxShipments(box.id, true, { signal: controller.signal });

        if (!controller.signal.aborted) {
          setData(response);
          setSelectedIds([]);
          selectedIdsRef.current = [];
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error.response?.data?.message ?? "Daftar shipment gagal dimuat. Silakan coba lagi.",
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
  }, [box.id, retryCount]);

  const visibleShipments = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const rows = shipments.filter((item) => {
      return (
        !keyword ||
        [
          item.code,
          item.sender?.name,
          item.recipient?.name,
          item.origin_location?.name,
          item.destination_location?.name,
        ].some((value) => (value ?? "").toLowerCase().includes(keyword))
      );
    });

    rows.sort((first, second) => {
      if (sortBy === "sender") {
        return (first.sender?.name ?? "").localeCompare(second.sender?.name ?? "", "id");
      }
      if (sortBy === "destination") {
        return (first.destination_location?.name ?? "").localeCompare(
          second.destination_location?.name ?? "",
          "id",
        );
      }
      return first.code.localeCompare(second.code, "id");
    });

    return rows;
  }, [search, shipments, sortBy]);

  function updateSelectedIds(nextIds) {
    selectedIdsRef.current = nextIds;
    setSelectedIds(nextIds);
    setReview(false);
    setSubmitError("");
  }

  function toggleShipment(shipmentId) {
    const current = selectedIdsRef.current;
    const next = current.includes(shipmentId)
      ? current.filter((id) => id !== shipmentId)
      : [...current, shipmentId];
    updateSelectedIds(next);
  }

  function selectVisible() {
    const next = [
      ...new Set([...selectedIdsRef.current, ...visibleShipments.map((item) => item.id)]),
    ];
    updateSelectedIds(next);
  }

  function handleScannedCode(code) {
    const normalizedCode = code.trim().toUpperCase();
    const shipment = shipments.find((item) => item.code.toUpperCase() === normalizedCode);

    if (!shipment) {
      return { tone: "error", message: `${code} tidak ada di box ini.` };
    }

    if (selectedIdsRef.current.includes(shipment.id)) {
      return { tone: "info", message: `${shipment.code} sudah dicentang sebelumnya.` };
    }

    updateSelectedIds([...selectedIdsRef.current, shipment.id]);
    return { tone: "success", message: `${shipment.code} berhasil dicentang.` };
  }

  async function handlePickup() {
    if (pickedCount === 0 || isSubmitting) {
      return;
    }

    let tripId = createdTripId;

    try {
      setIsSubmitting(true);
      setSubmitError("");

      if (type === "manual" && !tripId) {
        const result = await createManualPickup({
          box_id: box.id,
          to_location_id: destination.id,
        });
        tripId = result.trip.id;
        setCreatedTripId(tripId);
        onTripCreated?.();
      }

      if (type === "assigned") {
        tripId = box.trip?.id;
      }

      if (!tripId) {
        throw new Error("ID trip tidak ditemukan. Muat ulang dashboard dan coba lagi.");
      }

      await departDriverTrip(tripId, selectedIdsRef.current);
      onSuccess();
    } catch (error) {
      const message = error.response?.data?.message ?? error.message ?? "Pickup gagal dilakukan.";
      if (type === "manual" && tripId) {
        setReview(true);
        setSubmitError(
          `${message} Trip sudah dibuat, tetapi belum berangkat. Tekan Konfirmasi Pickup lagi untuk mengulang tahap berangkat tanpa membuat trip baru.`,
        );
      } else {
        setSubmitError(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const canClose = !isSubmitting;

  return (
    <Modal
      show
      centered
      scrollable
      size="xl"
      className="dashboard-modal driver-pickup-modal"
      onHide={canClose ? onClose : undefined}
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
    >
      <Modal.Header closeButton={canClose}>
        <div>
          <Modal.Title>{review ? "Konfirmasi Pickup" : "Verifikasi Kiriman"}</Modal.Title>
          <p>
            {box.name || box.code} · {box.code} · {box.shipment_count ?? shipments.length} kiriman
          </p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <div className="driver-pickup-modal__context">
          <span>
            <Box size={16} /> {box.location?.name ?? "Lokasi asal"}
          </span>
          <span>
            <Truck size={16} /> Tujuan: {tripDestination?.name ?? "-"}
          </span>
        </div>
        {isLoading ? (
          <div className="driver-pickup-modal__state" role="status">
            <LoaderCircle className="driver-pickup-modal__spinner" size={24} />
            <strong>Memuat daftar kiriman</strong>
            <span>Menyiapkan checklist dari isi box.</span>
          </div>
        ) : errorMessage ? (
          <div
            className="driver-pickup-modal__state driver-pickup-modal__state--error"
            role="alert"
          >
            <CircleAlert size={24} />
            <strong>Isi box gagal dimuat</strong>
            <span>{errorMessage}</span>
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              <RefreshCw size={16} /> Coba lagi
            </button>
          </div>
        ) : (
          <>
            <div className="driver-pickup-modal__summary">
              <div>
                <small>Total di box</small>
                <strong>{shipments.length}</strong>
              </div>
              <div>
                <small>Akan dibawa</small>
                <strong>{pickedCount}</strong>
              </div>
              <div>
                <small>Ditinggalkan</small>
                <strong>{leftCount}</strong>
              </div>
            </div>
            {review ? (
              <div className="driver-pickup-modal__review">
                <ClipboardCheck size={27} />
                <h3>Pastikan kiriman sudah sesuai</h3>
                <p>
                  Anda akan membawa <strong>{pickedCount} kiriman</strong> menuju{" "}
                  <strong>{tripDestination?.name ?? "-"}</strong>.
                </p>
                {leftCount > 0 && (
                  <p className="driver-pickup-modal__warning">
                    <CircleAlert size={17} /> {leftCount} kiriman yang tidak dicentang akan{" "}
                    {box.location?.operation_mode === "pic_less" || box.status === "open"
                      ? "dipindah ke box pengganti"
                      : "dikeluarkan ke antrean shipment"}
                    .
                  </p>
                )}
                <p>Konfirmasi ini akan menjalankan pickup dan memperbarui status kiriman.</p>
              </div>
            ) : (
              <>
                <div
                  className="driver-pickup-modal__mode-switch"
                  role="group"
                  aria-label="Cara verifikasi shipment"
                >
                  <button
                    type="button"
                    className={mode === "checklist" ? "is-active" : ""}
                    onClick={() => setMode("checklist")}
                  >
                    <ClipboardCheck size={16} /> Checklist
                  </button>
                  <button
                    type="button"
                    className={mode === "scan" ? "is-active" : ""}
                    onClick={() => setMode("scan")}
                  >
                    <Camera size={16} /> Scan Kamera
                  </button>
                </div>
                {mode === "scan" ? (
                  <DriverPickupScanPanel
                    selectedCount={pickedCount}
                    totalCount={shipments.length}
                    onDetected={handleScannedCode}
                  />
                ) : (
                  <>
                    <div className="driver-pickup-modal__tools">
                      <label className="driver-pickup-modal__search">
                        <Search size={17} />
                        <input
                          className="form-control"
                          type="search"
                          value={search}
                          placeholder="Cari kode, pengirim, penerima, lokasi..."
                          onChange={(event) => setSearch(event.target.value)}
                        />
                      </label>
                      <select
                        className="form-select"
                        aria-label="Urutkan shipment"
                        value={sortBy}
                        onChange={(event) => setSortBy(event.target.value)}
                      >
                        <option value="code">Kode A–Z</option>
                        <option value="sender">Pengirim A–Z</option>
                        <option value="destination">Tujuan A–Z</option>
                      </select>
                    </div>
                    <div className="driver-pickup-modal__check-actions">
                      <span>{visibleShipments.length} kiriman ditampilkan</span>
                      <div>
                        <button
                          type="button"
                          onClick={selectVisible}
                          disabled={visibleShipments.length === 0 || Boolean(createdTripId)}
                        >
                          Centang yang tampil
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSelectedIds([])}
                          disabled={pickedCount === 0 || Boolean(createdTripId)}
                        >
                          Hapus pilihan
                        </button>
                      </div>
                    </div>
                    {visibleShipments.length > 0 ? (
                      <div className="driver-pickup-modal__shipment-list">
                        {visibleShipments.map((shipment) => (
                          <DriverPickupShipmentRow
                            key={shipment.id}
                            shipment={shipment}
                            checked={selectedIds.includes(shipment.id)}
                            onToggle={toggleShipment}
                            disabled={Boolean(createdTripId)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="driver-pickup-modal__state driver-pickup-modal__state--hint">
                        <Box size={23} />
                        <strong>Kiriman tidak ditemukan</strong>
                        <span>Ubah pencarian atau periksa isi box.</span>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </>
        )}
        {createdTripId && (
          <p className="driver-pickup-modal__notice" role="status">
            Trip sudah dibuat. Pilihan kiriman dikunci agar pickup dapat dicoba ulang dengan trip
            yang sama.
          </p>
        )}
        {submitError && (
          <p className="driver-pickup-modal__submit-error" role="alert">
            <CircleAlert size={17} /> {submitError}
          </p>
        )}
      </Modal.Body>
      <Modal.Footer>
        {review && createdTripId ? (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Tutup
          </button>
        ) : review ? (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setReview(false)}
            disabled={isSubmitting}
          >
            <ArrowLeft size={16} /> Ubah pilihan
          </button>
        ) : onBack && !createdTripId ? (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onBack}
            disabled={isSubmitting}
          >
            <ArrowLeft size={16} /> Pilih box lain
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Tutup
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary"
          disabled={isLoading || Boolean(errorMessage) || pickedCount === 0 || isSubmitting}
          onClick={
            review
              ? handlePickup
              : () => {
                  setMode("checklist");
                  setReview(true);
                }
          }
        >
          {isSubmitting ? (
            <LoaderCircle className="driver-pickup-modal__spinner" size={17} />
          ) : review ? (
            <Truck size={17} />
          ) : (
            <CheckCircle2 size={17} />
          )}
          {isSubmitting
            ? "Memproses pickup..."
            : review
              ? "Konfirmasi Pickup"
              : `Lanjut · ${pickedCount} kiriman`}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
