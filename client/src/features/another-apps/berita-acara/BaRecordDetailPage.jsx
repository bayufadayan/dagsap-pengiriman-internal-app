import "./BaRecordDetailPage.css";

import { CalendarDays, Check, CircleCheck, Clock3, FileText, UserRound, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import useToast from "@/components/ui/toast/useToast";
import { useAuth } from "@/features/auth/context/AuthContext";

import { canUserDecideBaApproval } from "./baApprovalAccess";
import { getBaApprovalDocumentData } from "./baDocumentSignatures";
import { getBaDocumentData } from "./baWordDocument";
import BaWordPreview from "./BaWordPreview";
import {
  approveBeritaAcara,
  getBeritaAcaraRecord,
  rejectBeritaAcara,
} from "./beritaAcaraApi";

const recordStatusLabels = {
  pending: "Menunggu Verifikasi",
  approved: "Selesai",
  rejected: "Ditolak",
};

const approvalStatusLabels = {
  waiting: "Menunggu giliran",
  pending: "Perlu diproses",
  approved: "Disetujui",
  rejected: "Ditolak",
};

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: value.includes("T") ? "short" : undefined,
  }).format(new Date(value));
}

function formatFieldValue(field, value) {
  if (value === null || value === undefined || value === "") return "-";
  if (field?.type === "date") return formatDate(`${value}T00:00:00`);
  return String(value);
}

function RecordFieldValues({ record }) {
  const fields = record.type?.fields ?? [];
  const values = record.field_values ?? {};

  return (
    <dl className="ba-record-detail__values">
      {Object.entries(values).map(([key, value]) => {
        const field = fields.find((item) => item.key === key);
        return (
          <div key={key}>
            <dt>{field?.label ?? key}</dt>
            <dd>{formatFieldValue(field, value)}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export default function BaRecordDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const isValidId = /^[1-9]\d*$/.test(id ?? "");
  const canVerify =
    user?.apps?.find((item) => item.code === "berita_acara" && item.access)?.roles?.includes(
      "verificator",
    ) ?? false;
  const [record, setRecord] = useState(null);
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [templateError, setTemplateError] = useState("");
  const [documentRenderError, setDocumentRenderError] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecord() {
      setLoading(true);
      setLoadError("");
      setTemplateError("");
      setDocumentRenderError(false);
      setRecord(null);
      setTemplate(null);
      let loadedRecord = false;

      try {
        const detail = await getBeritaAcaraRecord(id, { signal: controller.signal });
        if (controller.signal.aborted) return;
        loadedRecord = true;
        setRecord(detail);

        if (!detail.type?.is_document_template) return;
        if (!detail.type?.template_url) {
          setTemplateError("Template Word untuk Type ini belum tersedia.");
          return;
        }

        const response = await fetch(detail.type.template_url, { signal: controller.signal });
        if (!response.ok) throw new Error("File template Word gagal dimuat.");
        if (Number(response.headers.get("content-length")) > 10 * 1024 * 1024) {
          throw new Error("Ukuran template Word melebihi 10 MB.");
        }
        const file = await response.arrayBuffer();
        if (file.byteLength > 10 * 1024 * 1024) {
          throw new Error("Ukuran template Word melebihi 10 MB.");
        }
        if (!controller.signal.aborted) setTemplate(file);
      } catch (requestError) {
        if (requestError.name !== "AbortError" && !controller.signal.aborted) {
          const message =
            requestError instanceof TypeError
              ? "Template Word tidak dapat diakses dari browser. Periksa URL atau akses penyimpanan."
              : requestError.response?.data?.message ?? requestError.message;
          if (loadedRecord) setTemplateError(message);
          else setLoadError(message ?? "Detail berita acara gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    if (!isValidId) return () => controller.abort();

    loadRecord();
    return () => controller.abort();
  }, [id, isValidId, refresh]);

  const currentApproval = record?.approvals?.find((approval) => approval.status === "pending");
  const canAct = canUserDecideBaApproval(record, currentApproval, user?.id, canVerify);

  const approvalDocument = useMemo(
    () => getBaApprovalDocumentData(record?.approvals),
    [record?.approvals],
  );
  const documentData = useMemo(
    () =>
      record
        ? { ...getBaDocumentData(
            record.type?.fields ?? [], record.field_values ?? {}, record.ba_number,
          ), ...approvalDocument.names }
        : {},
    [record, approvalDocument],
  );

  const handleDocumentError = useCallback((error) => {
    setDocumentRenderError(Boolean(error));
  }, [setDocumentRenderError]);

  async function decideApproval(decision) {
    if (!currentApproval || actionLoading) return;
    setActionLoading(true);
    setActionError("");

    try {
      if (decision === "approved") await approveBeritaAcara(currentApproval.id);
      else await rejectBeritaAcara(currentApproval.id);
      setShowRejectModal(false);
      showToast({
        message: decision === "approved" ? "Berita acara berhasil disetujui." : "Berita acara ditolak.",
        variant: "success",
      });
      setRefresh((value) => value + 1);
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ?? "Keputusan verifikasi gagal disimpan. Coba lagi.";
      setActionError(message);
      showToast({ message, variant: "error" });
    } finally {
      setActionLoading(false);
    }
  }

  const backTo = location.state?.from ?? "/apps/berita-acara";
  const status = recordStatusLabels[record?.status] ?? record?.status ?? "-";
  const templateLoaded = Boolean(template);
  const showFieldFallback = Boolean(record && !record.type?.is_document_template) ||
    Boolean(templateError || documentRenderError);

  return (
    <div className="berita-acara-page ba-record-detail">
      <PageHeader
        title={record?.ba_number ?? "Detail Berita Acara"}
        description={record?.type?.name ?? "Informasi dan alur verifikasi berita acara."}
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Berita Acara", to: backTo },
          { label: "Detail" },
        ]}
        backLabel="Kembali"
        onBack={() => navigate(backTo)}
      />

      {!isValidId ? (
        <div className="alert alert-danger" role="alert">ID berita acara tidak valid.</div>
      ) : loading ? (
        <div className="ba-create-state" role="status">
          Memuat detail berita acara...
        </div>
      ) : loadError ? (
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">{loadError}</p>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setRefresh((value) => value + 1)}
          >
            Coba lagi
          </button>
        </div>
      ) : record ? (
        <>
          <section className="ba-record-detail__summary" aria-label="Informasi berita acara">
            <div>
              <span>Type</span>
              <strong>{record.type?.code} · {record.type?.name}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong className={`ba-record-detail__status ba-record-detail__status--${record.status}`}>
                {status}
              </strong>
            </div>
            <div>
              <span><UserRound size={15} aria-hidden="true" /> Dibuat oleh</span>
              <strong>{record.creator?.name ?? "-"}</strong>
            </div>
            <div>
              <span><CalendarDays size={15} aria-hidden="true" /> Dibuat pada</span>
              <strong>{formatDate(record.created_at)}</strong>
            </div>
          </section>

          <div className="ba-record-detail__layout">
            <section className="ba-record-detail__panel">
              <div className="ba-record-detail__panel-heading">
                <FileText size={18} aria-hidden="true" />
                <h2>{record.type?.is_document_template ? "Dokumen Berita Acara" : "Isi Berita Acara"}</h2>
              </div>
              <div className="ba-pane ba-record-detail__document">
                {templateLoaded ? (
                  <BaWordPreview
                    template={template}
                    data={documentData}
                    signatures={approvalDocument.signatures}
                    steps={approvalDocument.steps}
                    onError={handleDocumentError}
                  />
                ) : record.type?.is_document_template ? (
                  <div className="ba-record-detail__document-error" role="status">
                    {templateError || "Memuat dokumen..."}
                  </div>
                ) : null}
                {showFieldFallback && <RecordFieldValues record={record} />}
              </div>
            </section>

            <section className="ba-record-detail__panel">
              <div className="ba-record-detail__panel-heading">
                <Clock3 size={18} aria-hidden="true" />
                <h2>Alur Verifikasi</h2>
              </div>
              <ol className="ba-record-detail__timeline">
                {(record.approvals ?? []).map((approval, index) => {
                  const isCurrent = approval.id === currentApproval?.id;
                  return (
                    <li
                      key={approval.id}
                      className={`ba-record-detail__step ba-record-detail__step--${approval.status}${isCurrent ? " is-current" : ""}`}
                    >
                      <span className="ba-record-detail__step-icon" aria-hidden="true">
                        {approval.status === "approved" ? (
                          <Check size={16} />
                        ) : approval.status === "rejected" ? (
                          <X size={16} />
                        ) : approval.status === "pending" ? (
                          <Clock3 size={16} />
                        ) : (
                          <span>{index + 1}</span>
                        )}
                      </span>
                      <div className="ba-record-detail__step-content">
                        <strong>{approval.step?.label ?? `Step ${index + 1}`}</strong>
                        <span>{approval.pic?.name ?? "PIC belum ditentukan"}</span>
                        <small>{approvalStatusLabels[approval.status] ?? approval.status}</small>
                        {approval.decided_at && <small>{formatDate(approval.decided_at)}</small>}
                        {approval.status === "approved" && approval.signature_url && (
                          <img
                            className="ba-record-detail__signature"
                            src={approval.signature_url}
                            alt={`Tanda tangan ${approval.pic?.name ?? "PIC"}`}
                          />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
              {record.approvals?.length === 0 && (
                <p className="ba-record-detail__empty">Belum ada step verifikasi.</p>
              )}

              {canAct && (
                <div className="ba-record-detail__actions">
                  {actionError && <div className="alert alert-danger" role="alert">{actionError}</div>}
                  <p>
                    <CircleCheck size={16} aria-hidden="true" />
                    Ini giliran verifikasi kamu.
                  </p>
                  <div>
                    <button
                      type="button"
                      className="ba-record-detail__reject"
                      disabled={actionLoading}
                      onClick={() => setShowRejectModal(true)}
                    >
                      <X size={17} aria-hidden="true" /> Tolak
                    </button>
                    <button
                      type="button"
                      className="ba-record-detail__approve"
                      disabled={actionLoading}
                      onClick={() => decideApproval("approved")}
                    >
                      <Check size={17} aria-hidden="true" />
                      {actionLoading ? "Menyimpan..." : "Setujui"}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}

      <Modal
        show={showRejectModal}
        centered
        onHide={() => !actionLoading && setShowRejectModal(false)}
        backdrop={actionLoading ? "static" : true}
        keyboard={!actionLoading}
      >
        <Modal.Header closeButton={!actionLoading}>
          <Modal.Title>Tolak Berita Acara?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Berita acara <strong>{record?.ba_number}</strong> akan ditolak dan alur verifikasi
          dihentikan.
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={actionLoading}
            onClick={() => setShowRejectModal(false)}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={actionLoading}
            onClick={() => decideApproval("rejected")}
          >
            {actionLoading ? "Menyimpan..." : "Ya, Tolak"}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
