import "../berita-acara/BeritaAcaraPage.css";
import "../../admin/pages/AdminMasterPage.css";

import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useNavigate, useParams } from "react-router-dom";

import ShipmentLocationSelect from "@/components/shared/create-shipment-modal/ShipmentLocationSelect";
import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";

import {
  auditRecordAction,
  getAuditRecord,
  saveAuditResponse,
  updateAuditRecord,
} from "./auditReportApi";

export default function AuditReportDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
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
  const [refresh, setRefresh] = useState(0);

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
          data.responses?.find((entry) => entry.user_id === user?.id)?.response ?? "",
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

  const isOwner = record?.auditor_id === user?.id && roles.includes("auditor");
  const canEdit = isOwner && record?.status === "DRAFT";
  const canReview = roles.includes("pic_auditor") && record?.status === "WAITING_REVIEW";
  const canComplete = isOwner && record?.status === "WAITING_FINAL_SUBMIT";
  const statusLabels = {
    DRAFT: "Draft",
    WAITING_RESPONSE: "Menunggu Tanggapan PIC",
    WAITING_REVIEW: "Menunggu Review",
    WAITING_FINAL_SUBMIT: "Menunggu Final Submit",
    COMPLETED: "Selesai",
  };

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

  function updateSection(sectionId, field, value) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId ? { ...section, [field]: value } : section,
      ),
    );
  }

  const confirmations = {
    submit: "Laporan akan dikirim ke PIC dan tidak dapat diedit lagi.",
    "response-submit":
      "Tanggapan akan dikirim untuk seluruh section yang masih menjadi tanggung jawabmu.",
    review: "Review akan dikirim kepada auditor untuk final submit.",
    complete: "Laporan akan dinyatakan selesai.",
  };

  return (
    <div className="admin-master">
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
        <div className="admin-master__panel" role="status">
          Memuat laporan...
        </div>
      ) : (
        record && (
          <>
            <section className="admin-master__panel">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h2 className="mb-1">{record.type?.name ?? "Laporan Audit"}</h2>
                  <span className="text-muted">Auditor: {record.auditor?.name ?? "-"}</span>
                </div>
                <span className="badge text-bg-light border text-dark">
                  {statusLabels[record.status] ?? record.status}
                </span>
              </div>
              {canEdit ? (
                <div className="row g-3">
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
                <div className="admin-master__detail-grid">
                  <div>
                    <span className="text-muted">Cabang/Depo</span>
                    <p className="mb-0">{record.location?.name ?? "-"}</p>
                  </div>
                  <div>
                    <span className="text-muted">Periode kunjungan</span>
                    <p className="mb-0">
                      {record.start_visit_date ?? "-"} – {record.end_visit_date ?? "-"}
                    </p>
                  </div>
                </div>
              )}
            </section>
            <section className="admin-master__panel">
              <h2>Hasil Audit</h2>
              <div className="d-flex flex-column gap-3">
                {sections.map((section) => {
                  const response = record.responses?.find(
                    (entry) => entry.id === section.response_id,
                  );
                  return (
                    <div key={section.id} className="border rounded p-3">
                      <h3 className="fs-6 fw-semibold mb-3">
                        {section.section?.name ?? "Section"}
                      </h3>
                      {canEdit ? (
                        <div className="d-flex flex-column gap-3">
                          <div>
                            <label className="form-label" htmlFor={`report-${section.id}`}>
                              Report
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
                              Recommendation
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
                            <strong>Report</strong>
                            <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                              {section.report || "-"}
                            </p>
                          </div>
                          <div>
                            <strong>Recommendation</strong>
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
                    </div>
                  );
                })}
              </div>
            </section>
            {record.review && (
              <section className="admin-master__panel">
                <h2>Final Review</h2>
                <p className="text-muted mb-2">{record.review.reviewer?.name ?? "PIC Auditor"}</p>
                <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                  {record.review.review}
                </p>
              </section>
            )}
            {canEdit && (
              <div className="d-flex flex-wrap justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  disabled={saving}
                  onClick={() => act("draft")}
                >
                  Simpan Draft
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={saving}
                  onClick={() => setConfirm("submit")}
                >
                  Submit Laporan
                </button>
              </div>
            )}
            {record.can_respond && (
              <section className="admin-master__panel">
                <h2>Tanggapan PIC</h2>
                <p className="text-muted">
                  Satu tanggapan berlaku untuk section yang menjadi tanggung jawabmu dan belum
                  ditanggapi.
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
                <div className="d-flex flex-wrap justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    disabled={saving}
                    onClick={() => act("response-draft")}
                  >
                    Simpan Draft
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={saving || !responseText.trim()}
                    onClick={() => setConfirm("response-submit")}
                  >
                    Submit Tanggapan
                  </button>
                </div>
              </section>
            )}
            {canReview && (
              <section className="admin-master__panel">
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
                <div className="d-flex justify-content-end">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={saving || !reviewText.trim()}
                    onClick={() => setConfirm("review")}
                  >
                    Submit Review
                  </button>
                </div>
              </section>
            )}
            {canComplete && (
              <div className="d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={saving}
                  onClick={() => setConfirm("complete")}
                >
                  Final Submit
                </button>
              </div>
            )}
          </>
        )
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
    </div>
  );
}
