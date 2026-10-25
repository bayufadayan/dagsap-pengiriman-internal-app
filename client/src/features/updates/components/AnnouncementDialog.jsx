import "./AnnouncementDialog.css";

import { BookOpen } from "lucide-react";
import { useId } from "react";
import Modal from "react-bootstrap/Modal";

import { trapUpdateDialogFocus } from "../helper/updateDialogFocus";
import UpdateSummary from "./UpdateSummary";

export default function AnnouncementDialog({
  update,
  show = true,
  onHide,
  onRead,
  onDetail,
  preview = false,
}) {
  const titleId = useId();
  const descriptionId = useId();
  return (
    <Modal
      onKeyDown={trapUpdateDialogFocus}
      show={show}
      onHide={onHide}
      centered
      scrollable
      animation={false}
      className="announcement-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <Modal.Header>
        <Modal.Title as="h2" id={titleId}>
          <BookOpen size={22} aria-hidden="true" />
          {preview ? "Pratinjau announcement" : "Ada yang baru di SPID!"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="announcement-dialog__version">v{update.version}</p>
        <h3 id={descriptionId}>{update.title}</h3>
        <UpdateSummary content={update.content} />
      </Modal.Body>
      <Modal.Footer>
        {!preview && (
          <button type="button" className="btn btn-outline-primary" onClick={onDetail}>
            Lihat Detail Pembaruan
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={preview ? onHide : onRead}>
          {preview ? "Tutup pratinjau" : "Saya Sudah Membaca"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
