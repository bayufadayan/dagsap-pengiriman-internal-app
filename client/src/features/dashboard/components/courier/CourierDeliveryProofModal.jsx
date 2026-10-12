import "./CourierDeliveryProofModal.css";
import "./CourierModalBase.css";

import { Camera, FileCheck2, Info, PackageCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { Modal } from "react-bootstrap";

export default function CourierDeliveryProofModal({ group, onClose, onSubmit }) {
  const canGroup = group.shipments.length > 1 && Boolean(group.recipient?.id);
  const [proofMode, setProofMode] = useState(canGroup ? "group" : "single");
  const [singleShipmentId, setSingleShipmentId] = useState(group.shipments[0].id);
  const [fileName, setFileName] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const submittedIds = useMemo(
    () =>
      proofMode === "group"
        ? group.shipments.map((shipment) => shipment.id)
        : [singleShipmentId],
    [group.shipments, proofMode, singleShipmentId],
  );

  function handleSubmit() {
    if (!fileName) {
      setErrorMessage("Pilih foto bukti penerimaan terlebih dahulu.");
      return;
    }

    onSubmit({
      shipmentIds: submittedIds,
      proofFileName: fileName,
      notes: notes.trim(),
      proofMode,
    });
  }

  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      onHide={onClose}
      className="courier-modal"
      aria-labelledby="courier-proof-title"
    >
      <Modal.Header closeButton closeLabel="Tutup bukti penerimaan">
        <div>
          <Modal.Title id="courier-proof-title" as="h2">
            Bukti penerimaan
          </Modal.Title>
          <p>{group.recipient?.name ?? "Penerima tanpa akun"}</p>
        </div>
      </Modal.Header>

      <Modal.Body>
        {canGroup && (
          <fieldset className="courier-proof__mode">
            <legend>Cara mencatat bukti</legend>
            <label>
              <input
                type="radio"
                name="proof-mode"
                value="group"
                checked={proofMode === "group"}
                onChange={() => setProofMode("group")}
              />
              <span>
                <PackageCheck size={18} aria-hidden="true" />
                <span>
                  <strong>Satu bukti untuk penerima ini</strong>
                  <small>{group.shipments.length} shipment selesai bersama</small>
                </span>
              </span>
            </label>
            <label>
              <input
                type="radio"
                name="proof-mode"
                value="single"
                checked={proofMode === "single"}
                onChange={() => setProofMode("single")}
              />
              <span>
                <FileCheck2 size={18} aria-hidden="true" />
                <span>
                  <strong>Selesaikan satu shipment</strong>
                  <small>Shipment lain tetap dalam pengantaran</small>
                </span>
              </span>
            </label>
          </fieldset>
        )}

        {proofMode === "single" && (
          <label className="courier-proof__shipment-select">
            <span>Shipment yang diterima</span>
            <select
              value={singleShipmentId}
              onChange={(event) => setSingleShipmentId(event.target.value)}
            >
              {group.shipments.map((shipment) => (
                <option key={shipment.id} value={shipment.id}>
                  {shipment.code}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="courier-proof__file">
          <span aria-hidden="true">
            <Camera size={24} />
          </span>
          <span>
            <strong>{fileName || "Pilih foto bukti penerimaan"}</strong>
            <small>JPG, PNG, atau WEBP</small>
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              setFileName(event.target.files?.[0]?.name ?? "");
              setErrorMessage("");
            }}
          />
        </label>

        <label className="courier-proof__notes">
          <span>Catatan penerimaan (opsional)</span>
          <textarea
            rows={3}
            value={notes}
            placeholder="Contoh: diterima langsung oleh penerima"
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>

        {errorMessage && (
          <div className="courier-proof__error" role="alert">
            {errorMessage}
          </div>
        )}

        <div className="courier-proof__simulation-note">
          <Info size={16} aria-hidden="true" />
          Mode simulasi: foto hanya dipilih secara lokal dan tidak diunggah.
        </div>
      </Modal.Body>

      <Modal.Footer>
        <button type="button" className="courier-modal__secondary" onClick={onClose}>
          Batal
        </button>
        <button type="button" className="courier-modal__primary" onClick={handleSubmit}>
          Simpan bukti & selesaikan
        </button>
      </Modal.Footer>
    </Modal>
  );
}
