import "./PicModal.css";
import "./PicCreateBoxModal.css";

import { Info, MapPin, PackageCheck } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import MyTextField from "@/components/ui/MyTextField";

export default function PicCreateBoxModal({ locations, onClose, onSubmit }) {
  const [name, setName] = useState("");
  const [destinationLocationId, setDestinationLocationId] = useState("");
  const locationOptions = locations.map((location) => ({
    value: location.id,
    label: `${location.name} (${location.code})`,
  }));
  const selectedLocation =
    locationOptions.find((location) => location.value === destinationLocationId) ?? null;

  function handleSubmit(event) {
    event.preventDefault();

    if (!destinationLocationId) {
      return;
    }

    onSubmit({
      name: name.trim(),
      destinationLocationId,
    });
  }

  return (
    <Modal
      show
      centered
      onHide={onClose}
      className="pic-modal pic-create-box-modal"
      aria-labelledby="pic-create-box-title"
    >
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title id="pic-create-box-title">Buat Box Baru</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="pic-create-box-modal__fields">
            <MyTextField
              autoFocus
              label={
                <>
                  Nama box <small>(opsional)</small>
                </>
              }
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Box Operasional Pagi"
              maxLength={120}
              helperText={
                <>
                  <Info size={15} aria-hidden="true" />
                  <span>Jika dikosongkan, nama box akan dibuat otomatis oleh sistem.</span>
                </>
              }
            />

            <MySearchSelectField
              label="Tujuan box"
              options={locationOptions}
              value={selectedLocation}
              onChange={(option) => setDestinationLocationId(option?.value ?? "")}
              placeholder="Cari lokasi tujuan"
              noOptionsText="Lokasi tidak ditemukan."
              isClearable
              helperText={
                <>
                  <MapPin size={15} aria-hidden="true" />
                  <span>Tujuan ini digunakan saat box ditugaskan kepada driver.</span>
                </>
              }
            />
          </div>
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="pic-create-box-modal__cancel-button"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="submit"
            className="pic-create-box-modal__submit-button"
            disabled={!destinationLocationId}
          >
            <PackageCheck size={19} aria-hidden="true" />
            Buat Box
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
