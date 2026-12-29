import "../berita-acara/BeritaAcaraPage.css";
import "./AuditReportPage.css";

import { Check, ChevronRight, Download, History, Mail, Paperclip, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import ShipmentLocationSelect from "@/components/shared/create-shipment-modal/ShipmentLocationSelect";
import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getMyProfile } from "@/features/profile/api/profileApi";
import ProfileSignatureModal from "@/features/profile/components/ProfileSignatureModal";

import {
  auditRecordAction,
  deleteAuditAttachment,
  downloadAuditAttachment,
  getAuditRecord,
  saveAuditResponse,
  updateAuditRecord,
  uploadAuditAttachment,
} from "./auditReportApi";
import { downloadAuditReportPdf, printAuditReportPdf } from "./auditReportPdf";
import { auditStatusLabels, formatAuditPeriod, getAuditStatusClass } from "./auditReportUi";
import BarAttachmentItem from "./BarAttachmentItem";
import BarAttachmentPreviewModal from "./BarAttachmentPreviewModal";
import { readAttachmentPreview, updateAttachmentPreview } from "./barAttachmentUrl";
import BarEmailHistoryModal from "./BarEmailHistoryModal";
import BarEmailModal from "./BarEmailModal";

export default function AuditReportDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const roles =
    user?.apps?.find((app) => app.code === "branch_audit_reports" && app.access)?.roles ?? [];
  const [record, setRecord] = useState(null);
  const [sections, setSections] = useState([]);
  const [location, setLocation] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [responseText, setResponseText] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState("");
  const [signatureAction, setSignatureAction] = useState("");
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [emailModal, setEmailModal] = useState("");
  const preview = readAttachmentPreview(routeLocation.search);
  const previewSection = preview && sections.find((section) =>
    section.attachments?.some((attachment) => String(attachment.id) === preview.id),
  );
  const previewAttachment = previewSection?.attachments?.find((attachment) => String(attachment.id) === preview.id);

  function updatePreview(changes, replace = false) {
    navigate({ pathname: routeLocation.pathname, search: updateAttachmentPreview(routeLocation.search, changes), hash: routeLocation.hash },
      { replace, preventScrollReset: true });
  }

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await getAuditRecord(id, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setRecord(data);
        setSections(data.sections ?? []);
        setLocation(data.location ?? null);
        setStartDate(data.start_visit_date ?? "");
        setEndDate(data.end_visit_date ?? "");
        setResponseText(
          data.responses?.find((entry) => entry.user_id === user?.id && !entry.submitted_at)?.response ?? "",
        );
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Laporan audit gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [id, refresh, user?.id]);

  useEffect(() => {
    if (loading || !record) return;
    const match = /^#bar-attachment-([1-9]\d*)$/.exec(routeLocation.hash);
    if (match) document.getElementById(`bar-attachment-${match[1]}`)?.scrollIntoView({ block: "center" });
  }, [loading, record, routeLocation.hash]);

  async function exportPdf(action) {
    setExporting(true);
    setError("");
    try {
      if (action === "print") await printAuditReportPdf(record);
      else await downloadAuditReportPdf(record);
    } catch (exportError) {
      setError(exportError.message || "PDF laporan gagal dibuat. Coba lagi.");
    } finally {
      setExporting(false);
    }
  }

  const isOwner = record?.auditor_id === user?.id && roles.includes("auditor");
  const canEdit = isOwner && record?.status === "DRAFT";
  const canReview = roles.includes("pic_auditor") && record?.status === "WAITING_REVIEW";
  const canComplete = isOwner && record?.status === "WAITING_FINAL_SUBMIT";
  const canEmail = record?.status === "COMPLETED" && isOwner;
  const stages = [
    { status: "DRAFT", label: "Laporan Auditor" },
    { status: "WAITING_RESPONSE", label: "Tanggapan PIC" },
    { status: "WAITING_REVIEW", label: "Review PIC Auditor" },
    { status: "WAITING_FINAL_SUBMIT", label: "Pengajuan Akhir" },
    { status: "COMPLETED", label: "Selesai" },
  ];
  const stageIndex = stages.findIndex((stage) => stage.status === record?.status);

  async function saveDraft() {
    return updateAuditRecord(id, {
      location_id: location?.id ?? null,
      start_visit_date: startDate || null,
      end_visit_date: endDate || null,
      sections: sections.map((section) => ({
        id: section.id,
        report: section.report ?? "",
        recommendation: section.recommendation ?? "",
      })),
    });
  }

  async function act(action) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (action === "draft") {
        await saveDraft();
        setNotice("Draft laporan berhasil disimpan.");
      }
      if (action === "submit") {
        await saveDraft();
        await auditRecordAction(id, "submit");
        setNotice("Laporan berhasil dikirim ke PIC.");
      }
      if (action === "response-draft") {
        await saveAuditResponse(id, responseText);
        setNotice("Draft tanggapan berhasil disimpan.");
      }
      if (action === "response-submit") {
        await auditRecordAction(id, "response/submit", { response: responseText });
        setNotice("Tanggapan berhasil dikirim.");
      }
      if (action === "review") {
        await auditRecordAction(id, "review/submit", { review: reviewText });
        setNotice("Review berhasil dikirim ke auditor.");
      }
      if (action === "complete") {
        await auditRecordAction(id, "complete");
        setNotice("Laporan audit selesai.");
      }
      setConfirm("");
      setRefresh((value) => value + 1);
    } catch (requestError) {
      setConfirm("");
      setError(requestError.response?.data?.message ?? "Tindakan gagal dilakukan.");
    } finally {
      setSaving(false);
    }
  }

  async function requestConfirmation(action) {
    if (action === "submit") {
      setConfirm(action);
      return;
    }
    setSaving(true);
    setError("");
    try {
      const profile = await getMyProfile();
      if (profile.signature_url) setConfirm(action);
      else setSignatureAction(action);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Tanda tangan gagal diperiksa.");
    } finally {
      setSaving(false);
    }
  }

  function updateSection(sectionId, field, value) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId ? { ...section, [field]: value } : section,
      ),
    );
  }

  async function addAttachments(sectionId, files) {
    setSaving(true);
    setError("");
    const failures = [];
    for (const file of files) {
      try {
        const attachment = await uploadAuditAttachment(id, sectionId, file);
        setSections((current) => current.map((section) => section.id === sectionId
          ? { ...section, attachments: [...(section.attachments ?? []), attachment] }
          : section));
      } catch (requestError) {
        failures.push(`${file.name}: ${requestError.response?.data?.message ?? "Gagal diunggah"}`);
      }
    }
    if (failures.length) setError(failures.join("; "));
    setSaving(false);
  }

  async function removeAttachment() {
    if (!pendingAttachment) return;
    const { sectionId, attachmentId } = pendingAttachment;
    setSaving(true);
    setError("");
    try {
      await deleteAuditAttachment(id, sectionId, attachmentId);
      setSections((current) => current.map((section) => section.id === sectionId
        ? { ...section, attachments: section.attachments.filter((item) => item.id !== attachmentId) }
        : section));
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Lampiran gagal dihapus.");
    } finally {
      setPendingAttachment(null);
      setSaving(false);
    }
  }

  async function openAttachment(sectionId, attachment) {
    setError("");
    try {
      const blob = await downloadAuditAttachment(id, sectionId, attachment.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = attachment.file_name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Lampiran gagal diunduh. Coba lagi.");
    }
  }

  const confirmations = {
    submit: "Laporan akan dikirim ke PIC dan tidak dapat diedit lagi.",
    "response-submit":
      "Tanggapan akan dikirim untuk seluruh section yang masih menjadi tanggung jawabmu.",
    review: "Review akan dikirim kepada auditor untuk final submit.",
    complete: "Laporan akan dinyatakan selesai.",
  };

  return (
    <div className="bar-audit bar-audit-detail">
      <PageHeader
        title="Detail Laporan Audit"
        description="Lihat hasil audit dan tindak lanjutnya."
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Laporan Audit", to: "/apps/laporan-audit" },
          { label: "Detail" },
        ]}
        backLabel="Kembali"
        onBack={() => navigate("/apps/laporan-audit")}
      />
      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {loading ? (
        <div className="bar-audit-detail__panel" role="status">
          Memuat laporan...
        </div>
      ) : (
        record && (
          <>
            <section className="bar-audit-detail__panel">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h2 className="mb-1">{record.type?.name ?? "Laporan Audit"}</h2>
                  <span className="bar-audit-detail__muted">Auditor: {record.auditor?.name ?? "-"} · Laporan #{record.id}</span>
                </div>
                <span className={`ba-dashboard__status ba-dashboard__status--${getAuditStatusClass(record.status)}`}>
                  {auditStatusLabels[record.status] ?? record.status}
                </span>
              </div>
              <div className="bar-audit-detail__summary-body">
                {canEdit ? (
                  <div className="row g-3 flex-grow-1">
                    <div className="col-md-6">
                      <label className="form-label">Cabang/Depo</label>
                      <ShipmentLocationSelect value={location} onChange={setLocation} />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label" htmlFor="audit-start">
                        Awal kunjungan
                      </label>
                      <input
                        id="audit-start"
                        type="date"
                        className="form-control"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label" htmlFor="audit-end">
                        Akhir kunjungan
                      </label>
                      <input
                        id="audit-end"
                        type="date"
                        className="form-control"
                        min={startDate || undefined}
                        value={endDate}
                        onChange={(event) => setEndDate(event.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="bar-audit-detail__metadata">
                    <div>
                      <span className="bar-audit-detail__muted">Cabang/Depo</span>
                      <p className="mb-0">{record.location?.name ?? "-"}</p>
                    </div>
                    <div>
                      <span className="bar-audit-detail__muted">Periode kunjungan</span>
                      <p className="mb-0">
                        {formatAuditPeriod(record.start_visit_date, record.end_visit_date)}
                      </p>
                    </div>
                  </div>
                )}
                {(record.can_export_pdf || canEmail) && (
                  <div className="bar-audit-detail__export-actions">
                    {record.can_export_pdf && <button type="button" className="btn btn-outline-primary" disabled={exporting}
                      onClick={() => exportPdf("print")}>
                      <Printer size={16} className="me-2" aria-hidden="true" /> Print
                    </button>}
                    {record.can_export_pdf && <button type="button" className="btn btn-primary" disabled={exporting}
                      onClick={() => exportPdf("download")}>
                      <Download size={16} className="me-2" aria-hidden="true" /> Download PDF
                    </button>}
                    {canEmail && <>
                      <button type="button" className="btn btn-outline-primary" onClick={() => setEmailModal("history")}>
                        <History size={16} className="me-2" aria-hidden="true" /> Riwayat Email
                      </button>
                      <button type="button" className="btn btn-primary" onClick={() => setEmailModal("compose")}>
                        <Mail size={16} className="me-2" aria-hidden="true" /> Kirim Email
                      </button>
                    </>}
                  </div>
                )}
              </div>
            </section>
            <div className="bar-audit-detail__workspace">
              <div className="bar-audit-detail__content">
                <section className="bar-audit-detail__panel">
                  <h2>Hasil Audit</h2>
                  <div className="d-flex flex-column gap-3">
                    {sections.map((section, index) => {
                      const response = record.responses?.find(
                        (entry) => entry.id === section.response_id,
                      );
                      return (
                        <div key={section.id} id={`audit-section-${section.id}`} className="bar-audit-detail__section">
                          <h3>
                            <span className="bar-audit-detail__section-number">{String(index + 1).padStart(2, "0")}</span>
                            {section.section?.name ?? "Section"}
                          </h3>
                          {section.can_respond && <span className="badge text-bg-primary mb-2">Perlu tanggapan Anda</span>}
                          {canEdit ? (
                            <div className="d-flex flex-column gap-3">
                              <div>
                                <label className="form-label" htmlFor={`report-${section.id}`}>
                                  Laporan
                                </label>
                                <textarea
                                  id={`report-${section.id}`}
                                  className="form-control"
                                  rows={3}
                                  value={section.report ?? ""}
                                  onChange={(event) =>
                                    updateSection(section.id, "report", event.target.value)
                                  }
                                />
                              </div>
                              <div>
                                <label className="form-label" htmlFor={`recommendation-${section.id}`}>
                                  Rekomendasi
                                </label>
                                <textarea
                                  id={`recommendation-${section.id}`}
                                  className="form-control"
                                  rows={3}
                                  value={section.recommendation ?? ""}
                                  onChange={(event) =>
                                    updateSection(section.id, "recommendation", event.target.value)
                                  }
                                />
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="mb-3">
                                <strong>Laporan</strong>
                                <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                  {section.report || "-"}
                                </p>
                              </div>
                              <div>
                                <strong>Rekomendasi</strong>
                                <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                  {section.recommendation || "-"}
                                </p>
                              </div>
                              {response && (
                                <div className="mt-3 pt-3 border-top">
                                  <strong>Tanggapan {response.user?.name ?? "PIC"}</strong>
                                  <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                                    {response.response}
                                  </p>
                                </div>
                              )}
                            </>
                          )}
                          {(canEdit || section.attachments?.length > 0) && (
                            <div className="mt-3 pt-3 border-top">
                              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                                <strong><Paperclip size={16} aria-hidden="true" /> Dokumen Pendukung</strong>
                                {canEdit && (
                                  <label className={`btn btn-sm btn-outline-primary ${saving ? "disabled" : ""}`}>
                                    Tambah Lampiran
                                    <input
                                      className="visually-hidden"
                                      type="file"
                                      accept=".pdf,.jpg,.jpeg,.doc,.docx,.xls,.xlsx"
                                      multiple
                                      disabled={saving}
                                      onChange={(event) => {
                                        const files = Array.from(event.target.files ?? []);
                                        event.target.value = "";
                                        if (files.length) addAttachments(section.id, files);
                                      }}
                                    />
                                  </label>
                                )}
                              </div>
                              {canEdit && <small className="text-muted">PDF, JPG, Word, Excel · Maksimal 10 MB per file</small>}
                              {section.attachments?.map((attachment) => <BarAttachmentItem key={attachment.id}
                                recordId={id} sectionId={section.id} attachment={attachment} canEdit={canEdit} saving={saving}
                                onPreview={() => updatePreview({ lampiran: attachment.id, tampilan: null, sheet: null })}
                                onDownload={() => openAttachment(section.id, attachment)}
                                onDelete={() => setPendingAttachment({ sectionId: section.id, attachmentId: attachment.id })} />)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
                {record.review && (
                  <section className="bar-audit-detail__panel">
                    <h2>Final Review</h2>
                    <p className="text-muted mb-2">{record.review.reviewer?.name ?? "PIC Auditor"}</p>
                    <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                      {record.review.review}
                    </p>
                  </section>
                )}
                {record.can_respond && (
                  <section id="audit-response-panel" className="bar-audit-detail__panel">
                    <h2>Tanggapan PIC</h2>
                    <p className="text-muted">
                      Tanggapan ini berlaku untuk semua bagian yang menjadi tanggung jawab Anda dan belum ditanggapi.
                    </p>
                    <label htmlFor="audit-response" className="form-label">
                      Tanggapan
                    </label>
                    <textarea
                      id="audit-response"
                      className="form-control mb-3"
                      rows={5}
                      value={responseText}
                      onChange={(event) => setResponseText(event.target.value)}
                    />
                  </section>
                )}
                {canReview && (
                  <section id="audit-review-panel" className="bar-audit-detail__panel">
                    <h2>Final Review</h2>
                    <label htmlFor="audit-review" className="form-label">
                      Review PIC Auditor
                    </label>
                    <textarea
                      id="audit-review"
                      className="form-control mb-3"
                      rows={5}
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                    />
                  </section>
                )}
                {(canEdit || record.can_respond || canReview || canComplete) && (
                  <div className="bar-audit-detail__actions">
                    {(canEdit || record.can_respond) && (
                      <button type="button" className="btn btn-outline-primary" disabled={saving}
                        onClick={() => act(canEdit ? "draft" : "response-draft")}>
                        Simpan Draft
                      </button>
                    )}
                    <button type="button" className="btn btn-primary"
                      disabled={saving || (record.can_respond && !responseText.trim()) || (canReview && !reviewText.trim())}
                      onClick={() => requestConfirmation(canEdit ? "submit" : record.can_respond ? "response-submit" : canReview ? "review" : "complete")}>
                      {canEdit ? "Ajukan Laporan" : record.can_respond ? "Kirim Tanggapan" : canReview ? "Kirim Review" : "Selesaikan Laporan"}
                    </button>
                  </div>
                )}
              </div>
              <aside className="bar-audit-detail__sidebar">
                <section className="bar-audit-detail__panel">
                  <h2>Alur Laporan</h2>
                  <ol className="bar-audit-detail__stages">
                    {stages.map((stage, index) => (
                      <li key={stage.status} className={index === stageIndex ? "is-current" : index < stageIndex ? "is-done" : ""}
                        aria-current={index === stageIndex ? "step" : undefined}>
                        <span className="bar-audit-detail__stage-mark" aria-hidden="true">
                          {index < stageIndex ? <Check size={14} /> : index + 1}
                        </span>
                        <span>{stage.label}</span>
                      </li>
                    ))}
                  </ol>
                </section>
                {sections.length > 0 && (
                  <nav className="bar-audit-detail__panel" aria-label="Navigasi bagian audit">
                    <h2>Bagian Audit</h2>
                    <div className="bar-audit-detail__section-links">
                      {sections.map((section, index) => (
                        <a key={section.id} href={`#audit-section-${section.id}`}>
                          <span>{String(index + 1).padStart(2, "0")}. {section.section?.name ?? "Bagian"}</span>
                          <ChevronRight size={15} aria-hidden="true" />
                        </a>
                      ))}
                      {record.can_respond && <a href="#audit-response-panel">Tanggapan PIC <ChevronRight size={15} aria-hidden="true" /></a>}
                      {canReview && <a href="#audit-review-panel">Review <ChevronRight size={15} aria-hidden="true" /></a>}
                    </div>
                  </nav>
                )}
              </aside>
            </div>
          </>
        )
      )}
      {emailModal === "compose" && record && (
        <BarEmailModal record={record} senderName={user?.name} onClose={() => setEmailModal("")}
          onSent={() => { setEmailModal(""); setNotice("Email diterima server SMTP."); }} />
      )}
      {emailModal === "history" && record && (
        <BarEmailHistoryModal recordId={record.id} onClose={() => setEmailModal("")} />
      )}
      {!loading && record && preview && <BarAttachmentPreviewModal key={preview.id} recordId={id}
        sectionId={previewSection?.id} attachment={previewAttachment} full={preview.full} sheet={preview.sheet}
        onFullChange={(full) => updatePreview({ tampilan: full ? "penuh" : null })}
        onSheetChange={(sheet) => updatePreview({ sheet }, true)}
        onClose={() => updatePreview({ lampiran: null, tampilan: null, sheet: null }, true)} />}
      {signatureAction && (
        <ProfileSignatureModal onClose={() => setSignatureAction("")} onSaved={() => {
          setConfirm(signatureAction);
          setSignatureAction("");
        }} />
      )}
      {confirm && (
        <Modal show centered onHide={saving ? undefined : () => setConfirm("")}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title>Konfirmasi</Modal.Title>
          </Modal.Header>
          <Modal.Body>{confirmations[confirm]}</Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={saving}
              onClick={() => setConfirm("")}
            >
              Batal
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={saving}
              onClick={() => act(confirm)}
            >
              {saving ? "Memproses..." : "Ya, Lanjutkan"}
            </button>
          </Modal.Footer>
        </Modal>
      )}
      {pendingAttachment && (
        <Modal show centered onHide={saving ? undefined : () => setPendingAttachment(null)}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title>Hapus Lampiran</Modal.Title>
          </Modal.Header>
          <Modal.Body>Dokumen pendukung ini akan dihapus dari laporan dan penyimpanan.</Modal.Body>
          <Modal.Footer>
            <button type="button" className="btn btn-outline-secondary" disabled={saving}
              onClick={() => setPendingAttachment(null)}>Batal</button>
            <button type="button" className="btn btn-danger" disabled={saving}
              onClick={removeAttachment}>{saving ? "Menghapus..." : "Hapus"}</button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}
