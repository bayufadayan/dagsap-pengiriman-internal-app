import "./UpdateSummaryDialog.css";

import { useId } from "react";
import Modal from "react-bootstrap/Modal";

import { trapUpdateDialogFocus } from "../helper/updateDialogFocus";

export default function UpdateSummaryDialog({ summary, label, children, onHide }) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Modal
      show
      centered
      scrollable
      animation={false}
      className="update-summary-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onHide={onHide}
      onKeyDown={trapUpdateDialogFocus}
    >
      <Modal.Header closeButton closeLabel="Tutup">
        <Modal.Title as="h2" id={titleId}>
          Ringkasan {label}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body id={descriptionId}>{children ?? <p>{summary}</p>}</Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-primary" onClick={onHide}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
