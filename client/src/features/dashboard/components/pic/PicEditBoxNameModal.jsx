import "./PicModal.css";
import "./PicBoxMutationModal.css";

import { Save } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

import MyTextField from "@/components/ui/MyTextField";

export default function PicEditBoxNameModal({ box, onClose, onSubmit }) {
  const [name, setName] = useState(box.name ?? "");
  const [nameError, setNameError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const trimmedName = name.trim();
  const isDirty = trimmedName !== (box.name ?? "").trim();

  async function handleSubmit(event) {
    event.preventDefault();

    if (!trimmedName) {
      setNameError("Nama box wajib diisi.");
      return;
    }

    if (!isDirty || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      await onSubmit(box.id, { name: trimmedName });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ?? error.message ?? "Nama box gagal diperbarui.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      show
      centered
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      onHide={onClose}
      className="pic-modal pic-box-mutation-modal"
      aria-labelledby="pic-edit-box-name-title"
    >
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup ubah nama box">
          <Modal.Title id="pic-edit-box-name-title">Ubah Nama Box</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="pic-box-mutation-modal__box-code">
            <span>Kode box</span>
            <code>{box.code}</code>
          </div>

          <MyTextField
            autoFocus
            label="Nama box"
            value={name}
            maxLength={120}
            error={nameError}
            placeholder="Masukkan nama box"
            onChange={(event) => {
              setName(event.target.value);
              setNameError("");
              setSubmitError("");
            }}
          />

          {submitError && (
            <p className="pic-box-mutation-modal__error" role="alert">
              {submitError}
            </p>
          )}
        </Modal.Body>

        <Modal.Footer>
          <button
            type="button"
            className="pic-box-mutation-modal__cancel"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="submit"
            className="pic-box-mutation-modal__submit"
            disabled={!trimmedName || !isDirty || isSubmitting}
          >
            <Save size={18} aria-hidden="true" />
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
