import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { getAuditRecordEmails } from "./auditReportApi";

export default function BarEmailHistoryModal({ recordId, onClose }) {
  const [emails, setEmails] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAuditRecordEmails(recordId).then((data) => {
      if (active) setEmails(data);
    }).catch(() => {
      if (active) setError("Riwayat email gagal dimuat.");
    });
    return () => { active = false; };
  }, [recordId]);

  return (
    <Modal show size="lg" centered scrollable onHide={onClose}>
      <Modal.Header closeButton><Modal.Title>Riwayat Email</Modal.Title></Modal.Header>
      <Modal.Body>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {!error && !emails && <p role="status">Memuat riwayat...</p>}
        {emails?.length === 0 && <p className="text-muted mb-0">Belum ada email yang dikirim.</p>}
        {emails?.map((email) => (
          <details key={email.id} className="border rounded p-3 mb-2">
            <summary className="fw-semibold">{email.subject} · {email.status}</summary>
            <div className="mt-2">
              <div>Pengirim: {email.sender?.name ?? "-"}</div>
              <div>Penerima: {email.recipients?.join(", ") || "-"}</div>
              {email.cc_recipients?.length > 0 && <div>CC: {email.cc_recipients.join(", ")}</div>}
              <div>Waktu: {new Date(email.created_at).toLocaleString("id-ID")}</div>
              <iframe title={`Isi email ${email.subject}`} sandbox="" srcDoc={email.body_html}
                className="border rounded mt-3 w-100" style={{ height: 320 }} />
            </div>
          </details>
        ))}
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Tutup</button>
      </Modal.Footer>
    </Modal>
  );
}
