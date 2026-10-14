import "./PicModal.css";
import "./PicIncomingWorkflowModal.css";

import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

import useToast from "@/components/ui/toast/useToast";

import {
  createPicBox,
  entrustPicIncomingShipments,
  forwardPicIncomingShipments,
  getPicBoxShipments,
  getPicCourierOptions,
  getPicForwardBoxOptions,
  unloadPicIncomingShipments,
} from "../../api/picDashboardApi";
import { ENABLE_PIC_ENTRUST } from "../../constants/picFeatures";
import PicCreateBoxModal from "./PicCreateBoxModal";

export default function PicIncomingWorkflowModal({ box, location, onClose, onSuccess }) {
  const { showToast } = useToast();
  const [action, setAction] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreatingBox, setIsCreatingBox] = useState(false);
  const [shipmentError, setShipmentError] = useState("");
  const [options, setOptions] = useState([]);
  const [optionsError, setOptionsError] = useState("");
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [targetBoxId, setTargetBoxId] = useState("");
  const [courierId, setCourierId] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);
  const [optionsRefreshCount, setOptionsRefreshCount] = useState(0);
  const canCreateBox = location.operation_mode === "standard";
  const allowedStatuses =
    action === "forward"
      ? ["at_transit"]
      : action === "entrust"
        ? ["at_destination"]
        : ["at_transit", "at_destination"];
  const eligibleShipments = shipments.filter((shipment) =>
    allowedStatuses.includes(shipment.status),
  );
  const eligibleIds = eligibleShipments.map((shipment) => shipment.id);
  const selectedCount = selectedIds.filter((id) => eligibleIds.includes(id)).length;
  const isAllSelected = eligibleIds.length > 0 && selectedCount === eligibleIds.length;
  const selectedShipments = shipments.filter((shipment) => selectedIds.includes(shipment.id));
  const canForward = selectedShipments.length > 0 &&
    selectedShipments.every((shipment) => shipment.status === "at_transit");
  const canEntrust = selectedShipments.length > 0 &&
    selectedShipments.every((shipment) => shipment.status === "at_destination");
  const actionTitle = action === "forward" ? "Teruskan" : action === "entrust" ? "Titipkan" : "Keluarkan";

  useEffect(() => {
    const controller = new AbortController();

    async function loadShipments() {
      setIsLoading(true);
      setShipmentError("");

      try {
        const data = await getPicBoxShipments(box.id, true, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setShipments(data.shipments);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setShipmentError(
            error.response?.data?.message ?? "Daftar shipment masuk gagal dimuat.",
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
  }, [box.id, refreshCount]);

  useEffect(() => {
    if (!action || action === "unload" || (action === "entrust" && !ENABLE_PIC_ENTRUST)) {
      setOptions([]);
      setOptionsError("");
      setIsLoadingOptions(false);
      return undefined;
    }

    const controller = new AbortController();

    async function loadOptions() {
      setIsLoadingOptions(true);
      setOptionsError("");

      try {
        const data =
          action === "forward"
            ? await getPicForwardBoxOptions(box.id, { signal: controller.signal })
            : await getPicCourierOptions({ signal: controller.signal });
        if (!controller.signal.aborted) {
          setOptions(action === "forward" ? data.boxes ?? [] : data.couriers ?? []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setOptions([]);
          setOptionsError(error.response?.data?.message ?? "Pilihan gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingOptions(false);
        }
      }
    }

    loadOptions();
    return () => controller.abort();
  }, [action, box.id, optionsRefreshCount]);

  function handleActionChange(nextAction) {
    if (isSubmitting) {
      return;
    }
    setAction(nextAction);
    setSubmitError("");
  }

  function handleSelectShipment(shipmentId, checked) {
    setSelectedIds((current) =>
      checked ? [...current, shipmentId] : current.filter((id) => id !== shipmentId),
    );
    setSubmitError("");
  }

  async function handleCreateTargetBox(payload) {
    const createdBox = await createPicBox(payload);
    const newBoxId = createdBox?.id ?? createdBox?.box?.id;

    setIsCreatingBox(false);
    setOptionsRefreshCount((current) => current + 1);
    if (newBoxId) {
      setTargetBoxId(newBoxId);
    }
    await onSuccess?.();
    showToast({ message: "Box baru berhasil dibuat.", variant: "success" });
  }

  async function handleSubmit(nextAction) {
    if (isSubmitting || isLoading || shipmentError) {
      return;
    }

    const ids = selectedIds.filter((id) => eligibleIds.includes(id));
    if (ids.length === 0) {
      setSubmitError("Pilih minimal satu shipment.");
      return;
    }
    if (ids.length > 100) {
      setSubmitError("Maksimal 100 shipment dalam satu proses.");
      return;
    }
    if (nextAction === "forward" && !targetBoxId) {
      setSubmitError("Pilih box tujuan terlebih dahulu.");
      return;
    }
    if (nextAction === "entrust" && !courierId) {
      setSubmitError("Pilih kurir terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    try {
      if (nextAction === "forward") {
        await forwardPicIncomingShipments(box.id, ids, targetBoxId);
      } else if (nextAction === "entrust" && ENABLE_PIC_ENTRUST) {
        await entrustPicIncomingShipments(box.id, ids, courierId);
      } else if (nextAction === "unload") {
        await unloadPicIncomingShipments(box.id, ids);
      } else {
        throw new Error("Aksi tidak tersedia.");
      }

      setSelectedIds([]);
      setAction(null);
      showToast({
        message: `${ids.length} shipment berhasil diproses (${nextAction === "forward" ? "teruskan" : nextAction === "entrust" ? "titipkan" : "keluarkan"}).`,
        variant: "success",
      });
      await onSuccess?.();
      setRefreshCount((current) => current + 1);
      if (nextAction === "forward" || nextAction === "entrust") {
        setOptionsRefreshCount((current) => current + 1);
      }
    } catch (error) {
      setSubmitError(error.response?.data?.message ?? error.message ?? "Shipment gagal diproses.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Modal
        show={!isCreatingBox}
        centered
        size="lg"
        onHide={() => !isSubmitting && onClose()}
        backdrop={isSubmitting ? "static" : true}
        keyboard={!isSubmitting}
        className="pic-modal pic-incoming-workflow"
        aria-labelledby="pic-incoming-workflow-title"
      >
        <form onSubmit={(event) => {
          event.preventDefault();
          if (action) {
            handleSubmit(action);
          }
        }}>
          <Modal.Header closeButton={!isSubmitting}>
            <Modal.Title id="pic-incoming-workflow-title">Kelola Shipment Masuk</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p className="pic-incoming-workflow__subtitle">
              <strong>{box.name ?? box.code}</strong> · {box.code}
            </p>

            <p className="pic-incoming-workflow__hint">
              {action === "forward"
                ? "Pilih box operasional untuk menerima shipment transit yang dipilih."
                : action === "entrust"
                  ? "Pilih kurir untuk menerima shipment tujuan akhir yang dipilih."
                  : action === "unload"
                    ? "Pastikan shipment yang dipilih sudah benar sebelum dikeluarkan dari box."
                    : "Centang satu atau beberapa shipment, lalu pilih tindakan di bagian bawah modal."}
            </p>

            {shipmentError && <div className="alert alert-danger" role="alert">{shipmentError}</div>}
            {isLoading ? (
              <p className="text-secondary" role="status">Memuat shipment...</p>
            ) : (
              <>
                <div className="pic-incoming-workflow__select-all">
                  <label>
                    <input type="checkbox" checked={isAllSelected} disabled={!eligibleIds.length || isSubmitting}
                      onChange={(event) => setSelectedIds(event.target.checked ? eligibleIds.slice(0, 100) : [])} />
                    Pilih semua yang memenuhi syarat ({eligibleIds.length})
                  </label>
                  <span>{selectedCount} dipilih</span>
                </div>
                <div className="pic-incoming-workflow__list">
                  {shipments.map((shipment) => {
                    const eligible = allowedStatuses.includes(shipment.status);
                    return (
                      <label key={shipment.id} className={`pic-incoming-workflow__shipment${eligible ? "" : " is-disabled"}`}>
                        <input type="checkbox" checked={selectedIds.includes(shipment.id)}
                          disabled={!eligible || isSubmitting}
                          onChange={(event) => handleSelectShipment(shipment.id, event.target.checked)} />
                        <span className="pic-incoming-workflow__shipment-info">
                          <strong>{shipment.code}</strong>
                          <small>{shipment.recipient?.name ?? "Penerima tidak tersedia"} · {shipment.destination_location?.name ?? "-"}</small>
                        </span>
                        <span className="pic-incoming-workflow__status">
                          {shipment.status === "at_transit" ? "Transit" : shipment.status === "at_destination" ? "Tujuan akhir" : shipment.status}
                        </span>
                      </label>
                    );
                  })}
                  {!shipments.length && !shipmentError && (
                    <p className="pic-incoming-workflow__empty">Tidak ada shipment aktif dalam box.</p>
                  )}
                </div>
              </>
            )}

            {action === "forward" && (
              <div className="pic-incoming-workflow__field">
                <label htmlFor="pic-forward-target">Box tujuan</label>
                <div className="pic-incoming-workflow__choice">
                  <select id="pic-forward-target" className="form-select" value={targetBoxId}
                    disabled={isSubmitting || isLoadingOptions}
                    onChange={(event) => setTargetBoxId(event.target.value)}>
                    <option value="">Pilih box operasional</option>
                    {options.map((target) => (
                      <option key={target.id} value={target.id}>
                        {target.name ?? target.code} ({target.code}) · {target.destination_location?.name ?? "Tanpa tujuan"}
                      </option>
                    ))}
                  </select>
                  {canCreateBox && (
                    <button type="button" className="btn btn-outline-primary"
                      disabled={isSubmitting}
                      onClick={() => setIsCreatingBox(true)}>+ Buat Box Baru</button>
                  )}
                </div>
                {isLoadingOptions && <small>Memuat pilihan box...</small>}
                {!isLoadingOptions && !optionsError && options.length === 0 && (
                  <small>Belum ada box OPEN. {canCreateBox ? "Buat box baru untuk melanjutkan." : "Hubungi PIC lokasi."}</small>
                )}
              </div>
            )}

            {action === "entrust" && ENABLE_PIC_ENTRUST && (
              <div className="pic-incoming-workflow__field">
                <label htmlFor="pic-entrust-courier">Kurir penerima titipan</label>
                <select id="pic-entrust-courier" className="form-select" value={courierId}
                  disabled={isSubmitting || isLoadingOptions}
                  onChange={(event) => setCourierId(event.target.value)}>
                  <option value="">Pilih kurir</option>
                  {options.map((courier) => (
                    <option key={courier.id} value={courier.id}>{courier.name}</option>
                  ))}
                </select>
                {isLoadingOptions && <small>Memuat daftar kurir...</small>}
              </div>
            )}
            {optionsError && action !== "unload" && (
              <p className="text-danger small" role="alert">{optionsError}</p>
            )}
            {submitError && <p className="text-danger small" role="alert">{submitError}</p>}
          </Modal.Body>
          <Modal.Footer className="pic-incoming-workflow__footer">
            {action ? (
              <>
                <button type="button" className="btn btn-outline-secondary"
                  disabled={isSubmitting} onClick={() => handleActionChange(null)}>
                  Kembali
                </button>
                <button type="submit" className="btn btn-primary"
                  disabled={isSubmitting || isLoading || Boolean(shipmentError) || isLoadingOptions || Boolean(optionsError) || selectedCount === 0 || (action === "forward" && !targetBoxId) || (action === "entrust" && !courierId)}>
                  {isSubmitting ? "Memproses..." : `Konfirmasi ${actionTitle} (${selectedCount})`}
                </button>
              </>
            ) : (
              <div className="pic-incoming-workflow__footer-actions">
                <button type="button" className="btn btn-primary" disabled={isSubmitting || isLoading || Boolean(shipmentError) || selectedCount === 0}
                  onClick={() => handleActionChange("unload")}>Keluarkan
                </button>
                <button type="button" className="btn btn-outline-primary" disabled={isSubmitting || isLoading || Boolean(shipmentError) || !canForward}
                  title={!canForward ? "Pilih hanya shipment transit" : undefined}
                  onClick={() => handleActionChange("forward")}>Teruskan</button>
                {ENABLE_PIC_ENTRUST && (
                  <button type="button" className="btn btn-outline-primary" disabled={isSubmitting || isLoading || Boolean(shipmentError) || !canEntrust}
                    title={!canEntrust ? "Pilih hanya shipment tujuan akhir" : undefined}
                    onClick={() => handleActionChange("entrust")}>Titipkan</button>
                )}
              </div>
            )}
          </Modal.Footer>
        </form>
      </Modal>
      {isCreatingBox && (
        <PicCreateBoxModal
          originLocationId={location.id}
          pickupMethod={location.pickup_method}
          onClose={() => setIsCreatingBox(false)}
          onSubmit={handleCreateTargetBox}
        />
      )}
    </>
  );
}
