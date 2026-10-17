import "../DashboardModal.css";
import "./DriverExecutiveModal.css";

import { ArrowLeft, ClipboardCheck, Info, PackagePlus, ScanLine } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";

import { executivePickupExisting, executivePickupNew, getExecutiveLocations } from "../../api/driverExecutiveApi";
import DriverExecutiveLocationField from "./DriverExecutiveLocationField";
import DriverExecutivePhotoField from "./DriverExecutivePhotoField";

export default function DriverExecutivePickupModal({ type, onClose, onSuccess }) {
  const isNew = type === "new";
  const [stage, setStage] = useState("form");
  const [shipmentCode, setShipmentCode] = useState("");
  const [category, setCategory] = useState("document");
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientAlias, setRecipientAlias] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [originMode, setOriginMode] = useState("registered");
  const [originName, setOriginName] = useState("");
  const [originId, setOriginId] = useState("");
  const [destinationMode, setDestinationMode] = useState("registered");
  const [destinationName, setDestinationName] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(null);
  const [locations, setLocations] = useState([]);
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [locationsError, setLocationsError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadLocations() {
      try {
        const rows = await getExecutiveLocations({ signal: controller.signal });
        if (!controller.signal.aborted) setLocations(rows);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLocationsError(error.response?.data?.message ?? "Daftar lokasi gagal dimuat. Coba tutup lalu buka lagi.");
        }
      } finally {
        if (!controller.signal.aborted) setLocationsLoading(false);
      }
    }

    loadLocations();
    return () => controller.abort();
  }, []);

  function getLocationLabel(id) {
    return locations.find((location) => location.id === id)?.name ?? "Lokasi tidak ditemukan";
  }

  async function handleSubmit() {
    if (!canReview || isSubmitting) return;

    const payload = {
      notes: notes.trim(),
      ...(destinationMode === "registered"
        ? { to_location_id: destinationId }
        : { new_location_name: destinationName.trim() }),
    };

    if (isNew) {
      Object.assign(payload, {
        shipment_category: category,
        sender_name: senderName.trim(),
        sender_phone: senderPhone.trim(),
        recipient_name: recipientName.trim(),
        recipient_alias: recipientAlias.trim(),
        recipient_phone: recipientPhone.trim(),
        ...(originMode === "registered"
          ? { from_location_id: originId }
          : { new_from_location_name: originName.trim() }),
      });
    } else {
      payload.shipment_code = shipmentCode.trim();
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      const result = isNew
        ? await executivePickupNew(payload, photo)
        : await executivePickupExisting(payload, photo);
      onSuccess(result);
    } catch (error) {
      setSubmitError(error.response?.data?.message ?? error.message ?? "Pickup Executive gagal diproses.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReview(event) {
    event.preventDefault();
    setStage("review");
  }

  const validOrigin = !isNew || (originMode === "new" ? Boolean(originName.trim()) : Boolean(originId));
  const validDestination = destinationMode === "new" ? Boolean(destinationName.trim()) : Boolean(destinationId);
  const sameLocation = isNew && originMode === "registered" && destinationMode === "registered" && originId === destinationId;
  const canReview = Boolean(photo) && photo.size <= 5 * 1024 * 1024 &&
    (isNew ? senderName.trim().length >= 2 && recipientName.trim().length >= 2 : Boolean(shipmentCode.trim())) &&
    validOrigin && validDestination && !sameLocation;

  return (
    <Modal
      show
      onHide={isSubmitting ? undefined : onClose}
      size="lg"
      centered
      scrollable
      backdrop="static"
      keyboard={!isSubmitting}
      className="dashboard-modal driver-executive-modal"
      aria-labelledby="driver-executive-pickup-title"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup pickup Executive">
        <div className="driver-executive-modal__heading">
          <span className="driver-executive-modal__heading-icon" aria-hidden="true">{isNew ? <PackagePlus size={21} /> : <ScanLine size={21} />}</span>
          <div>
            <span className="driver-executive-modal__context">Pickup Executive</span>
            <Modal.Title id="driver-executive-pickup-title" as="h2">{isNew ? "Buat & Ambil Pengiriman Baru" : "Ambil Shipment Terdaftar"}</Modal.Title>
            <small>{isNew ? "Pickup New" : "Pickup Existing"} · {stage === "review" ? "Tinjau data" : "Form pengambilan"}</small>
          </div>
        </div>
      </Modal.Header>
      <Modal.Body>
        {stage === "form" ? (
          <form id="driver-executive-pickup-form" onSubmit={handleReview}>
            {!isNew ? (
              <div className="driver-executive-modal__panel">
                <div className="driver-executive-modal__section-title"><ScanLine size={17} /> Identifikasi shipment</div>
                <label htmlFor="executive-shipment-code" className="form-label fw-semibold">Kode Shipment <span className="text-danger">*</span></label>
                <input id="executive-shipment-code" className="form-control" autoFocus type="text" maxLength={80} placeholder="Scan atau masukkan kode shipment" value={shipmentCode} onChange={(event) => setShipmentCode(event.target.value)} required />
                <div className="form-text">Kode akan diperiksa backend saat konfirmasi pickup.</div>
              </div>
            ) : (
              <div className="driver-executive-modal__panel">
                <div className="driver-executive-modal__section-title"><PackagePlus size={17} /> Informasi shipment baru</div>
                <div className="mb-3">
                  <label className="form-label fw-semibold" htmlFor="executive-category">Kategori kiriman <span className="text-danger">*</span></label>
                  <select id="executive-category" className="form-select" value={category} onChange={(event) => setCategory(event.target.value)}>
                    <option value="document">Dokumen</option>
                    <option value="goods">Barang</option>
                  </select>
                </div>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" htmlFor="executive-sender-name">Nama pengirim <span className="text-danger">*</span></label>
                    <input id="executive-sender-name" className="form-control" maxLength={150} minLength={2} required value={senderName} onChange={(event) => setSenderName(event.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" htmlFor="executive-sender-phone">Telepon pengirim</label>
                    <input id="executive-sender-phone" type="tel" className="form-control" maxLength={30} value={senderPhone} onChange={(event) => setSenderPhone(event.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" htmlFor="executive-recipient-name">Nama penerima <span className="text-danger">*</span></label>
                    <input id="executive-recipient-name" className="form-control" maxLength={150} minLength={2} required value={recipientName} onChange={(event) => setRecipientName(event.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold" htmlFor="executive-recipient-phone">Telepon penerima</label>
                    <input id="executive-recipient-phone" type="tel" className="form-control" maxLength={30} value={recipientPhone} onChange={(event) => setRecipientPhone(event.target.value)} />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold" htmlFor="executive-recipient-alias">Alias penerima (opsional)</label>
                    <input id="executive-recipient-alias" className="form-control" maxLength={150} value={recipientAlias} onChange={(event) => setRecipientAlias(event.target.value)} />
                  </div>
                </div>
              </div>
            )}

            <div className="driver-executive-modal__panel">
              <div className="driver-executive-modal__section-title">Lokasi pengiriman</div>
              <div className="row g-3">
                {isNew && (
                  <div className="col-md-6">
                    <DriverExecutiveLocationField id="executive-origin" label="Lokasi asal" mode={originMode} onModeChange={setOriginMode} value={originName} onChange={setOriginName} selectedId={originId} onSelectId={setOriginId} locations={locations} isLoading={locationsLoading} loadError={locationsError} />
                  </div>
                )}
                <div className={isNew ? "col-md-6" : "col-12"}>
                  <DriverExecutiveLocationField id="executive-destination" label="Lokasi tujuan" mode={destinationMode} onModeChange={setDestinationMode} value={destinationName} onChange={setDestinationName} selectedId={destinationId} onSelectId={setDestinationId} locations={locations} isLoading={locationsLoading} loadError={locationsError} />
                </div>
              </div>
            </div>

            <div className="driver-executive-modal__panel">
              <div className="driver-executive-modal__section-title">Bukti pickup & catatan</div>
              <DriverExecutivePhotoField photo={photo} onChange={setPhoto} label="Foto bukti pickup" />
              <label className="form-label fw-semibold mt-3" htmlFor="executive-pickup-notes">Catatan (opsional)</label>
              <textarea id="executive-pickup-notes" className="form-control" rows={3} maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Informasi tambahan untuk pengiriman ini..." />
            </div>
            {sameLocation && <p className="text-danger small" role="alert">Lokasi asal dan tujuan tidak boleh sama.</p>}
          </form>
        ) : (
          <div className="driver-executive-modal__panel" role="status">
            <div className="driver-executive-modal__section-title"><ClipboardCheck size={17} /> Tinjau data pickup</div>
            <dl className="driver-executive-modal__review">
              <div><dt>Jenis pickup</dt><dd>{isNew ? "Shipment baru" : "Shipment terdaftar"}</dd></div>
              {isNew ? (
                <>
                  <div><dt>Kategori</dt><dd>{category === "document" ? "Dokumen" : "Barang"}</dd></div>
                  <div><dt>Pengirim</dt><dd>{senderName}{senderPhone ? ` · ${senderPhone}` : ""}</dd></div>
                  <div><dt>Penerima</dt><dd>{recipientName}{recipientPhone ? ` · ${recipientPhone}` : ""}{recipientAlias ? ` (${recipientAlias})` : ""}</dd></div>
                  <div><dt>Lokasi asal</dt><dd>{originMode === "new" ? originName : getLocationLabel(originId)}</dd></div>
                </>
              ) : <div><dt>Kode kiriman</dt><dd>{shipmentCode}</dd></div>}
              <div><dt>Tujuan</dt><dd>{destinationMode === "new" ? destinationName : getLocationLabel(destinationId)}</dd></div>
              <div><dt>Foto bukti</dt><dd>{photo?.name ?? "Belum dipilih"}</dd></div>
              {notes && <div><dt>Catatan</dt><dd>{notes}</dd></div>}
            </dl>
            <p className="driver-executive-modal__notice mb-0"><Info size={16} /> Konfirmasi akan mencatat pickup dan langsung memulai perjalanan Executive.</p>
          </div>
        )}
      </Modal.Body>
      {submitError && <div className="alert alert-danger mx-3 mb-0" role="alert">{submitError}</div>}
      <Modal.Footer>
        {stage === "review" ? (
          <button type="button" className="btn btn-outline-secondary me-auto" disabled={isSubmitting} onClick={() => setStage("form")}><ArrowLeft size={16} /> Kembali edit</button>
        ) : <button type="button" className="btn btn-outline-secondary me-auto" disabled={isSubmitting} onClick={onClose}>Batal</button>}
        {stage === "form" ? (
          <button type="submit" form="driver-executive-pickup-form" className="btn driver-executive-modal__primary" disabled={!canReview}>Tinjau pickup</button>
        ) : <button type="button" className="btn driver-executive-modal__primary" disabled={isSubmitting} onClick={handleSubmit}>{isSubmitting ? "Memproses pickup..." : "Konfirmasi pickup"}</button>}
      </Modal.Footer>
    </Modal>
  );
}
