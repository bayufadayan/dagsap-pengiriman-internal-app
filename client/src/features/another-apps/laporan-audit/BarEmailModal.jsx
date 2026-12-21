import { X } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getUsers } from "@/features/users/api/userApi";

import { sendAuditRecordEmail } from "./auditReportApi";
import { getAuditEmailDraft } from "./barEmailDraft";

export default function BarEmailModal({ record, senderName, onClose, onSent }) {
  const [draft, setDraft] = useState(() => getAuditEmailDraft(record, senderName));
  const [recipients, setRecipients] = useState([]);
  const [manualEmail, setManualEmail] = useState("");
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError(false);
      try {
        const data = await getUsers({ query, options: { signal: controller.signal } });
        if (!controller.signal.aborted) setOptions((data.rows ?? [])
          .filter((user) => user.email)
          .map((user) => ({ value: user.email, label: `${user.name} · ${user.email}` })));
      } catch {
        if (!controller.signal.aborted) {
          setOptions([]);
          setSearchError(true);
        }
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [search]);

  function addEmail(value) {
    const email = value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Masukkan alamat email yang valid.");
      return false;
    }
    setRecipients((current) => current.includes(email) ? current : [...current, email]);
    setError("");
    return true;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const pending = manualEmail.trim().toLowerCase();
    if (pending && !addEmail(pending)) return;
    const to = [...new Set([...recipients, ...(pending ? [pending] : [])])];
    if (!to.length || !draft.subject.trim() || !draft.body_text.trim()) {
      setError("Penerima, subjek, dan isi email wajib diisi.");
      return;
    }
    setSending(true);
    try {
      await sendAuditRecordEmail(record.id, { ...draft, recipients: to });
      onSent();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Email gagal dikirim. Periksa riwayat sebelum mencoba lagi.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal show size="lg" centered scrollable onHide={sending ? undefined : onClose}>
      <Modal.Header closeButton={!sending}>
        <Modal.Title>Kirim Email Laporan Audit</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form id="bar-email-form" onSubmit={submit} noValidate>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <div className="mb-3">
            <MySearchSelectField
              label="Pilih user SPID"
              placeholder="Cari nama atau NIK"
              options={search.trim().length >= 2 ? options : []}
              value={null}
              inputValue={search}
              isLoading={searching}
              isDisabled={sending}
              noOptionsText={searchError ? "Pencarian gagal." : "Ketik minimal 2 karakter."}
              onInputChange={(value, action) => {
                if (action.action === "input-change") {
                  setSearch(value);
                  setOptions([]);
                  setSearchError(false);
                  if (value.trim().length < 2) setSearching(false);
                }
              }}
              onChange={(option) => {
                if (option) addEmail(option.value);
                setSearch("");
                setOptions([]);
                setSearching(false);
              }}
            />
          </div>
          <label className="form-label" htmlFor="bar-manual-email">Email manual</label>
          <div className="input-group mb-2">
            <input id="bar-manual-email" type="email" className="form-control"
              placeholder="nama@contoh.com" value={manualEmail} disabled={sending}
              onChange={(event) => setManualEmail(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (addEmail(manualEmail)) setManualEmail("");
                }
              }} />
            <button type="button" className="btn btn-outline-primary" disabled={sending || !manualEmail.trim()}
              onClick={() => { if (addEmail(manualEmail)) setManualEmail(""); }}>Tambah</button>
          </div>
          <div className="d-flex flex-wrap gap-2 mb-3" aria-label="Daftar penerima">
            {recipients.map((email) => (
              <span key={email} className="badge text-bg-light border text-dark d-inline-flex align-items-center gap-2">
                {email}
                <button type="button" className="btn p-0 border-0" disabled={sending}
                  aria-label={`Hapus ${email}`}
                  onClick={() => setRecipients((current) => current.filter((item) => item !== email))}>
                  <X size={14} aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
          <label className="form-label" htmlFor="bar-email-subject">Subjek</label>
          <input id="bar-email-subject" className="form-control mb-3" maxLength={255}
            value={draft.subject} disabled={sending}
            onChange={(event) => setDraft({ ...draft, subject: event.target.value })} />
          <label className="form-label" htmlFor="bar-email-body">Isi email</label>
          <textarea id="bar-email-body" className="form-control" rows={16} maxLength={200000}
            value={draft.body_text} disabled={sending}
            onChange={(event) => setDraft({ ...draft, body_text: event.target.value })} />
        </form>
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" disabled={sending} onClick={onClose}>Batal</button>
        <button type="submit" form="bar-email-form" className="btn btn-primary" disabled={sending}>
          {sending ? "Mengirim..." : "Kirim Email"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
