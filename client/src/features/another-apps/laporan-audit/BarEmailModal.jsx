import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import z from "zod";

import { getAuditEmailRecipients, sendAuditRecordEmail } from "./auditReportApi";
import { getAuditEmailDraft } from "./barEmailDraft";
import BarEmailRecipientsField from "./BarEmailRecipientsField";

const emailSchema = z.string().trim().email().max(254);
const isValidEmail = (value) => emailSchema.safeParse(value).success;
const normalizeEmail = (value) => value.trim().toLowerCase();

export default function BarEmailModal({ record, senderName, onClose, onSent }) {
  const [draft, setDraft] = useState(() => getAuditEmailDraft(record, senderName));
  const [recipients, setRecipients] = useState([]);
  const [cc, setCc] = useState([]);
  const [showCc, setShowCc] = useState(false);
  const [manualEmail, setManualEmail] = useState("");
  const [manualCc, setManualCc] = useState("");
  const [missingUsers, setMissingUsers] = useState([]);
  const [loadingRecipients, setLoadingRecipients] = useState(true);
  const [recipientError, setRecipientError] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getAuditEmailRecipients(record.id, { signal: controller.signal }).then((users) => {
      if (controller.signal.aborted) return;
      const emails = users.map((user) => normalizeEmail(user.email ?? ""));
      const automatic = emails.filter(isValidEmail);
      setRecipients((current) => [...new Set([...automatic, ...current])]);
      setCc((current) => current.filter((email) => !automatic.includes(email)));
      setMissingUsers(users.filter((user) => !isValidEmail(normalizeEmail(user.email ?? ""))));
    }).catch(() => {
      if (!controller.signal.aborted) setRecipientError("Penerima otomatis gagal dimuat. Tambahkan penerima secara manual.");
    }).finally(() => {
      if (!controller.signal.aborted) setLoadingRecipients(false);
    });
    return () => controller.abort();
  }, [record.id]);

  function addEmail(value, field) {
    const email = normalizeEmail(value);
    if (!isValidEmail(email)) {
      setError("Masukkan alamat email yang valid.");
      return false;
    }
    if ((field === "to" ? cc : recipients).includes(email)) {
      setError("Alamat email sudah ada di daftar penerima lainnya.");
      return false;
    }
    const update = field === "to" ? setRecipients : setCc;
    update((current) => current.includes(email) ? current : [...current, email]);
    setError("");
    return true;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const pendingTo = normalizeEmail(manualEmail);
    const pendingCc = showCc ? normalizeEmail(manualCc) : "";
    if ((pendingTo && !isValidEmail(pendingTo)) || (pendingCc && !isValidEmail(pendingCc))) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    const to = [...new Set([...recipients, ...(pendingTo ? [pendingTo] : [])])];
    const carbonCopy = [...new Set([...(showCc ? cc : []), ...(pendingCc ? [pendingCc] : [])])]
      .filter((email) => !to.includes(email));
    if (!to.length || !draft.subject.trim() || !draft.body_text.trim()) {
      setError("Penerima, subjek, dan isi email wajib diisi.");
      return;
    }
    if (to.length + carbonCopy.length > 50) {
      setError("Maksimal 50 penerima termasuk CC.");
      return;
    }
    setSending(true);
    try {
      await sendAuditRecordEmail(record.id, { ...draft, recipients: to, cc_recipients: carbonCopy });
      onSent();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Email gagal dikirim. Periksa riwayat sebelum mencoba lagi.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal show size="lg" centered scrollable onHide={sending ? undefined : onClose}>
      <Modal.Header closeButton={!sending}><Modal.Title>Kirim Email Laporan Audit</Modal.Title></Modal.Header>
      <Modal.Body>
        <form id="bar-email-form" onSubmit={submit} noValidate>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          {loadingRecipients && <p role="status">Memuat penerima otomatis...</p>}
          {recipientError && <div className="alert alert-warning" role="alert">{recipientError}</div>}
          {missingUsers.length > 0 && <div className="alert alert-warning">
            Email belum tersedia atau tidak valid untuk: {missingUsers.map((user) => user.name).join(", ")}. Tambahkan alamatnya secara manual.
          </div>}
          <BarEmailRecipientsField id="bar-to" label="Penerima" recipients={recipients} pending={manualEmail}
            onPendingChange={setManualEmail} onAdd={(value) => addEmail(value, "to")}
            onRemove={(email) => setRecipients((current) => current.filter((item) => item !== email))} disabled={sending} />
          <button type="button" className="btn btn-sm btn-outline-secondary mb-3" disabled={sending}
            aria-expanded={showCc} aria-controls="bar-cc-panel" onClick={() => {
              if (showCc) { setCc([]); setManualCc(""); }
              setShowCc(!showCc);
            }}>{showCc ? "Nonaktifkan CC" : "Tambahkan CC"}</button>
          {showCc && <div id="bar-cc-panel">
            <BarEmailRecipientsField id="bar-cc" label="CC" recipients={cc} pending={manualCc}
              onPendingChange={setManualCc} onAdd={(value) => addEmail(value, "cc")}
              onRemove={(email) => setCc((current) => current.filter((item) => item !== email))} disabled={sending} />
          </div>}
          <label className="form-label" htmlFor="bar-email-subject">Subjek</label>
          <input id="bar-email-subject" className="form-control mb-3" maxLength={255}
            value={draft.subject} disabled={sending}
            onChange={(event) => setDraft({ ...draft, subject: event.target.value })} />
          <label className="form-label" htmlFor="bar-email-body">Isi email</label>
          <textarea id="bar-email-body" className="form-control" rows={16} maxLength={200000}
            value={draft.body_text} disabled={sending}
            onChange={(event) => setDraft({ ...draft, body_text: event.target.value })} />
          <small className="text-muted">Teks di antara ** akan tampil tebal pada email.</small>
          <details className="mt-3">
            <summary>Pratinjau isi email</summary>
            <div className="border rounded p-3 mt-2" style={{ whiteSpace: "pre-wrap" }}>
              {draft.body_text.split(/(\*\*[^*\r\n]+\*\*)/g).map((part, index) =>
                part.startsWith("**") && part.endsWith("**")
                  ? <strong key={index}>{part.slice(2, -2)}</strong> : part,
              )}
            </div>
          </details>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" disabled={sending} onClick={onClose}>Batal</button>
        <button type="submit" form="bar-email-form" className="btn btn-primary" disabled={sending || loadingRecipients}>
          {sending ? "Mengirim..." : "Kirim Email"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
