import "./PicModal.css";
import "./PicBoxMutationModal.css";

import { LockKeyhole, PackageX, Trash2, UnlockKeyhole, UserX } from "lucide-react";
import { useState } from "react";
import { Modal } from "react-bootstrap";

const ACTION_CONFIG = {
  lock: {
    title: "Kunci Box",
    description:
      "Setelah dikunci, isi dan detail box tidak dapat diubah sampai box dibuka kembali.",
    confirmLabel: "Kunci Box",
    submittingLabel: "Mengunci...",
    icon: LockKeyhole,
    tone: "primary",
  },
  unlock: {
    title: "Buka Kunci Box",
    description: "Box akan dibuka kembali sehingga isi dan detailnya dapat diperbarui.",
    confirmLabel: "Buka Kunci",
    submittingLabel: "Membuka...",
    icon: UnlockKeyhole,
    tone: "primary",
  },
  empty: {
    title: "Kosongkan Box",
    description:
      "Semua shipment akan dikeluarkan dari box dan dikembalikan ke antrean. Tindakan ini tidak menghapus shipment.",
    confirmLabel: "Kosongkan Box",
    submittingLabel: "Mengosongkan...",
    icon: PackageX,
    tone: "danger",
  },
  delete: {
    title: "Hapus Box",
    description:
      "Box akan dihapus permanen. Pastikan box sudah kosong sebelum melanjutkan.",
    confirmLabel: "Hapus Box",
    submittingLabel: "Menghapus...",
    icon: Trash2,
    tone: "danger",
  },
  cancel_assignment: {
    title: "Batalkan Penugasan",
    description:
      "Driver dan kenek akan dilepas dari box. Box kembali ke status terkunci dan dapat ditugaskan ulang.",
    confirmLabel: "Batalkan Penugasan",
    submittingLabel: "Membatalkan...",
    icon: UserX,
    tone: "danger",
  },
};

export default function PicBoxActionConfirmModal({ action, box, onClose, onConfirm }) {
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const config = ACTION_CONFIG[action];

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
      setSubmitError(
        error.response?.data?.message ?? error.message ?? "Aksi box gagal dilakukan.",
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
