import "./PicModal.css";
import "./PicBoxMutationModal.css";

import { useState } from "react";
import { Modal } from "react-bootstrap";

import { PIC_ACTION_CONFIG } from "@/lib/constants/mappingLabels";

export default function PicBoxActionConfirmModal({ action, box, onClose, onConfirm }) {
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const config = PIC_ACTION_CONFIG[action];

  if (!config) {
    return null;
  }

  const ActionIcon = config.icon;

  async function handleConfirm() {
    if (isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      await onConfirm(action, box);
    } catch (error) {
      setSubmitError(error.response?.data?.message ?? error.message ?? "Aksi box gagal dilakukan.");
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
      aria-labelledby="pic-box-action-title"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel={`Tutup konfirmasi ${config.title}`}>
        <Modal.Title id="pic-box-action-title">{config.title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div
          className={`pic-box-mutation-modal__confirmation pic-box-mutation-modal__confirmation--${config.tone}`}
        >
          <span className="pic-box-mutation-modal__icon" aria-hidden="true">
            <ActionIcon size={24} />
          </span>
          <div>
            <p>{config.description}</p>
            <strong>{box.name || box.code}</strong>
            {box.name && <span>{box.code}</span>}
          </div>
        </div>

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
          type="button"
          className={`pic-box-mutation-modal__submit pic-box-mutation-modal__submit--${config.tone}`}
          disabled={isSubmitting}
          onClick={handleConfirm}
        >
          <ActionIcon size={18} aria-hidden="true" />
          {isSubmitting ? config.submittingLabel : config.confirmLabel}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
