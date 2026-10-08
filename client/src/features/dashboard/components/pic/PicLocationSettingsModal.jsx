import "./PicModal.css";
import "./PicLocationSettingsModal.css";

import { MapPin, Save } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import MySelectField from "@/components/ui/MySelectField";
import MyTextField from "@/components/ui/MyTextField";

const OPERATION_MODE_OPTIONS = [
  { value: "standard", label: "Standar" },
  { value: "pic_less", label: "Tanpa PIC" },
];

const PICKUP_METHOD_OPTIONS = [
  { value: "pic_assigned", label: "Ditugaskan oleh PIC" },
  { value: "driver_self_service", label: "Diambil mandiri oleh driver" },
];

export default function PicLocationSettingsModal({ location, onSubmit, onClose }) {
  const [values, setValues] = useState(() => ({
    name: location.name ?? "",
    code: location.code ?? "",
    operation_mode: location.operation_mode ?? "standard",
    pickup_method: location.pickup_method ?? "pic_assigned",
    address: location.address ?? "",
    phone: location.phone ?? "",
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isDirty =
    values.name !== (location.name ?? "") ||
    values.code !== (location.code ?? "") ||
    values.operation_mode !== (location.operation_mode ?? "standard") ||
    values.pickup_method !== (location.pickup_method ?? "pic_assigned") ||
    values.address !== (location.address ?? "") ||
    values.phone !== (location.phone ?? "");

  function handleChange(fieldName) {
    return (event) => {
      const nextValue = event.target.value;

      setValues((current) => ({ ...current, [fieldName]: nextValue }));
      setFieldErrors((current) => ({ ...current, [fieldName]: "" }));
      setSubmitError("");
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const nextErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = "Nama lokasi wajib diisi.";
    }

    if (!values.code.trim()) {
      nextErrors.code = "Kode lokasi wajib diisi.";
    }

    if (!values.operation_mode) {
      nextErrors.operation_mode = "Mode operasional wajib dipilih.";
    }

    if (!values.pickup_method) {
      nextErrors.pickup_method = "Metode pickup wajib dipilih.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      document.getElementById(`pic-location-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      await onSubmit({
        name: values.name.trim(),
        code: values.code.trim(),
        operation_mode: values.operation_mode,
        pickup_method: values.pickup_method,
        address: values.address.trim() || null,
        phone: values.phone.trim() || null,
      });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ?? error.message ?? "Perubahan lokasi gagal disimpan.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      show
      centered
      size="lg"
      onHide={onClose}
      className="pic-modal pic-location-settings-modal"
      aria-labelledby="pic-location-settings-title"
    >
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton closeLabel="Tutup pengaturan lokasi">
          <Modal.Title id="pic-location-settings-title">Edit Lokasi</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="pic-location-settings-modal__heading">
            <span aria-hidden="true">
              <MapPin size={21} />
            </span>
            <div>
              <strong>{location.name}</strong>
              <p>Perbarui informasi operasional untuk lokasi aktif ini.</p>
            </div>
          </div>

          <div className="pic-location-settings-modal__form">
            <MyTextField
              id="pic-location-name"
              label="Nama lokasi"
              value={values.name}
              onChange={handleChange("name")}
              error={fieldErrors.name}
              maxLength={150}
              autoFocus
              required
            />

            <MyTextField
              id="pic-location-code"
              className="pic-location-settings-modal__readonly-field"
              label="Kode lokasi (Tidak dapat diubah)"
              value={values.code}
              onChange={handleChange("code")}
              error={fieldErrors.code}
              maxLength={50}
              readOnly
              required
            />

            <MySelectField
              id="pic-location-operation_mode"
              label="Mode operasional"
              value={values.operation_mode}
              onChange={handleChange("operation_mode")}
              error={fieldErrors.operation_mode}
              options={OPERATION_MODE_OPTIONS}
              placeholder="Pilih mode operasional"
              required
            />

            <MySelectField
              id="pic-location-pickup_method"
              label="Metode pickup"
              value={values.pickup_method}
              onChange={handleChange("pickup_method")}
              error={fieldErrors.pickup_method}
              options={PICKUP_METHOD_OPTIONS}
              placeholder="Pilih metode pickup"
              required
            />

            <MyTextField
              id="pic-location-phone"
              label="Nomor telepon"
              type="tel"
              value={values.phone}
              onChange={handleChange("phone")}
              placeholder="Belum ada nomor telepon"
              maxLength={30}
            />

            <MyTextField
              id="pic-location-id"
              label="ID lokasi (Tidak dapat diubah)"
              value={location.id ?? ""}
              // helperText="ID sistem tidak dapat diubah."
              className="pic-location-settings-modal__readonly-field"
              readOnly
            />

            <div className="my-field pic-location-settings-modal__address-field">
              <label className="my-field__label" htmlFor="pic-location-address">
                Alamat
              </label>
              <div className="my-field__control">
                <textarea
                  id="pic-location-address"
                  className="pic-location-settings-modal__textarea"
                  value={values.address}
                  onChange={handleChange("address")}
                  placeholder="Alamat lokasi belum tersedia"
                  rows={4}
                />
              </div>
            </div>
          </div>

          {submitError && (
            <p className="pic-location-settings-modal__submit-error" role="alert">
              {submitError}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="pic-location-settings-modal__cancel-button"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="submit"
            className="pic-location-settings-modal__submit-button"
            disabled={!isDirty || isSubmitting}
          >
            <Save size={17} aria-hidden="true" />
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
