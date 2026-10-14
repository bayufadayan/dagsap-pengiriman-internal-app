import "./DriverExecutiveModal.css";

import { ArrowLeft, ClipboardCheck, Crown, Info, PackagePlus, ScanLine } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import DriverExecutiveLocationField from "./DriverExecutiveLocationField";
import DriverExecutivePhotoField from "./DriverExecutivePhotoField";

export default function DriverExecutivePickupModal({ type, onClose }) {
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
  const [destinationMode, setDestinationMode] = useState("registered");
  const [destinationName, setDestinationName] = useState("");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(null);

  function handleReview(event) {
    event.preventDefault();
    // TASK 11: hanya tinjau data lokal; request multipart baru dibuat di TASK 12.
    setStage("review");
  }

  const canReview = Boolean(photo) && (isNew ? senderName.trim().length >= 2 && recipientName.trim().length >= 2 : Boolean(shipmentCode.trim())) &&
    (!isNew || (originMode === "new" && Boolean(originName.trim()))) &&
    destinationMode === "new" && Boolean(destinationName.trim());

  return (
    <Modal show onHide={onClose} size="lg" centered scrollable backdrop="static" className="driver-executive-modal">
      <Modal.Header closeButton>
        <div className="driver-executive-modal__heading">
          <span className="driver-executive-modal__heading-icon">{isNew ? <PackagePlus size={21} /> : <ScanLine size={21} />}</span>
          <div>
            <span className="driver-executive-modal__eyebrow"><Crown size={13} /> Executive Pickup</span>
            <Modal.Title as="h2">{isNew ? "Buat & Ambil Pengiriman Baru" : "Ambil Shipment Terdaftar"}</Modal.Title>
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
                <div className="form-text">Verifikasi kode ke database akan dilakukan pada TASK 12.</div>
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
                    <DriverExecutiveLocationField id="executive-origin" label="Lokasi asal" mode={originMode} onModeChange={setOriginMode} value={originName} onChange={setOriginName} />
                  </div>
                )}
                <div className={isNew ? "col-md-6" : "col-12"}>
                  <DriverExecutiveLocationField id="executive-destination" label="Lokasi tujuan" mode={destinationMode} onModeChange={setDestinationMode} value={destinationName} onChange={setDestinationName} />
                </div>
              </div>
            </div>

            <div className="driver-executive-modal__panel">
              <div className="driver-executive-modal__section-title">Bukti pickup & catatan</div>
              <DriverExecutivePhotoField photo={photo} onChange={setPhoto} label="Foto bukti pickup" />
              <label className="form-label fw-semibold mt-3" htmlFor="executive-pickup-notes">Catatan (opsional)</label>
              <textarea id="executive-pickup-notes" className="form-control" rows={3} maxLength={1000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Informasi tambahan untuk pengiriman ini..." />
            </div>
            <p className="driver-executive-modal__notice"><Info size={16} aria-hidden="true" /> Form ini masih tahap UI. Pilihan lokasi terdaftar dan proses pickup akan aktif setelah integrasi TASK 12.</p>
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
                  <div><dt>Lokasi asal</dt><dd>{originMode === "new" ? originName : "Lokasi terdaftar"}</dd></div>
                </>
              ) : <div><dt>Kode kiriman</dt><dd>{shipmentCode}</dd></div>}
              <div><dt>Tujuan</dt><dd>{destinationMode === "new" ? destinationName : "Lokasi terdaftar"}</dd></div>
              <div><dt>Foto bukti</dt><dd>{photo?.name ?? "Belum dipilih"}</dd></div>
              {notes && <div><dt>Catatan</dt><dd>{notes}</dd></div>}
            </dl>
            <p className="driver-executive-modal__notice mb-0"><Info size={16} /> Data belum disimpan ke server. Konfirmasi pickup akan diaktifkan pada TASK 12.</p>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        {stage === "review" ? (
          <button type="button" className="btn btn-outline-secondary me-auto" onClick={() => setStage("form")}><ArrowLeft size={16} /> Kembali edit</button>
        ) : <button type="button" className="btn btn-outline-secondary me-auto" onClick={onClose}>Batal</button>}
        {stage === "form" ? (
          <button type="submit" form="driver-executive-pickup-form" className="btn driver-executive-modal__primary" disabled={!canReview}>Tinjau pickup</button>
        ) : <button type="button" className="btn driver-executive-modal__primary" disabled title="Akan diaktifkan pada TASK 12">Konfirmasi pickup</button>}
      </Modal.Footer>
    </Modal>
  );
}
