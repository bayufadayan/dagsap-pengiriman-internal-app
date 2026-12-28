import "./CreateBeritaAcaraPage.css";

import { Columns2, Eye, Send, SquarePen } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import useToast from "@/components/ui/toast/useToast";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getMyProfile } from "@/features/profile/api/profileApi";
import ProfileSignatureModal from "@/features/profile/components/ProfileSignatureModal";

import BaAttachmentPage from "./BaAttachmentPage";
import BaAttachmentsInput from "./BaAttachmentsInput";
import BaDocumentEditor from "./BaDocumentEditor";
import { getBaApprovalDocumentData } from "./baDocumentSignatures";
import { createBaRecordPayload, getBaRecordFormError } from "./baRecordForm";
import { getBaDocumentData, loadBaTemplate } from "./baWordDocument";
import BaWordPreview from "./BaWordPreview";
import { createBeritaAcaraRecord, getAvailableBaType, getBeritaAcaraRecord, submitBeritaAcaraRevision } from "./beritaAcaraApi";
import BeritaAcaraForm from "./BeritaAcaraForm";

const VIEW_MODES = [
  { value: "editor", label: "Editor", icon: SquarePen },
  { value: "split", label: "Split", icon: Columns2 },
  { value: "preview", label: "Preview", icon: Eye },
];

export default function CreateBeritaAcaraPage() {
  const navigate = useNavigate();
  const { id: revisionId } = useParams();
  const { user } = useAuth();
  const isRevision = Boolean(revisionId);
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const typeId = searchParams.get("type_id") ?? "";
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [defaultWarning, setDefaultWarning] = useState("");
  const [type, setType] = useState(null);
  const [template, setTemplate] = useState(null);
  const [fieldValues, setFieldValues] = useState({});
  const [viewMode, setViewMode] = useState("split");
  const [inputMode, setInputMode] = useState("document");
  const [showFieldHints, setShowFieldHints] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [revisionNote, setRevisionNote] = useState("");
  const [revisionDocument, setRevisionDocument] = useState(null);
  const [processingAttachments, setProcessingAttachments] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [pendingSignatureSubmit, setPendingSignatureSubmit] = useState(false);
  const valuesRef = useRef({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadTypeAndTemplate() {
      setLoading(true);
      setLoadError("");
      setDefaultWarning("");
      setType(null);
      setTemplate(null);
      setFieldValues({});
      setAttachments([]);
      setRevisionNote("");
      setRevisionDocument(null);
      valuesRef.current = {};

      if (!/^[1-9]\d*$/.test(isRevision ? revisionId : typeId)) {
        setLoadError(isRevision ? "ID berita acara tidak valid." : "Type Berita Acara belum dipilih. Kembali dan pilih type terlebih dahulu.");
        setLoading(false);
        return;
      }

      try {
        let detail;
        let selectedType;
        if (isRevision) {
          detail = await getBeritaAcaraRecord(revisionId, { signal: controller.signal });
          if (controller.signal.aborted) return;
          if (detail.status !== "revision_requested" || String(detail.creator?.id) !== String(user?.id)) {
            throw new Error("BA tidak tersedia untuk diperbaiki.");
          }
          const document = getBaApprovalDocumentData(detail.approvals ?? []);
          setRevisionDocument(document);
          setRevisionNote(detail.revision_history?.at(-1)?.note ?? "");
          setAttachments((detail.attachments ?? []).map((page) => ({
            id: `existing-${page.id}`,
            name: page.file_name,
            pages: [{ id: String(page.id), url: page.image_url, size: Number(page.file_size ?? 0) }],
          })));
          selectedType = { ...detail.type, is_ready: true, next_ba_number: detail.ba_number, approval_steps: document.steps };
        } else {
          selectedType = await getAvailableBaType(typeId, { signal: controller.signal });
        }
        if (controller.signal.aborted) return;

        setType(selectedType);
        setInputMode(selectedType.is_document_template ? "document" : "form");
        setViewMode(selectedType.is_document_template ? "split" : "editor");
        if (!Array.isArray(selectedType.fields)) {
          throw new Error("Konfigurasi field pada Type Berita Acara tidak valid.");
        }
        let city = "";
        if (!isRevision && selectedType.fields.some((field) => field.default_source === "user_location_city")) {
          try {
            const profile = await getMyProfile({ signal: controller.signal });
            city = profile.location?.city ?? "";
          } catch {
            if (controller.signal.aborted) return;
            setDefaultWarning("Kota lokasi tidak dapat dimuat. Isi tempat secara manual.");
          }
        }
        if (controller.signal.aborted) return;
        const today = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
        }).format(new Date());
        const initialValues = isRevision ? { ...detail.field_values } : Object.fromEntries(
          selectedType.fields.map((field) => [field.key,
            field.default_source === "today" && field.type === "date" ? today :
              field.default_source === "user_location_city" && field.type === "string" ? city : "",
          ]),
        );
        valuesRef.current = { ...initialValues, ba_number: selectedType.next_ba_number };
        setFieldValues(initialValues);

        if (!selectedType.is_ready) return;
        if (!selectedType.is_document_template) return;
        if (!selectedType.template_url) {
          throw new Error("Template Word belum tersedia pada type ini.");
        }

        const file = await loadBaTemplate(selectedType.template_url, controller.signal);
        if (!controller.signal.aborted) setTemplate(file);
      } catch (requestError) {
        if (requestError.name !== "AbortError" && !controller.signal.aborted) {
          const message = requestError instanceof TypeError
            ? "Template Word tidak dapat diakses dari browser. Periksa URL atau akses penyimpanan."
            : requestError.message ?? "Type Berita Acara gagal dimuat.";
          setLoadError(requestError.response?.data?.message ?? message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadTypeAndTemplate();
    return () => controller.abort();
  }, [retry, typeId, revisionId, isRevision, user?.id]);

  const handleChange = useCallback((field, value) => {
    valuesRef.current = { ...valuesRef.current, [field]: value };
    setFieldValues((previous) => ({ ...previous, [field]: value }));
  }, []);

  async function submitRecord() {
    setSubmitting(true);
    setSubmitError("");
    try {
      const payload = createBaRecordPayload(typeId, type?.fields ?? [], fieldValues);
      const pages = attachments.flatMap((item) => item.pages);
      const record = isRevision
        ? await submitBeritaAcaraRevision(revisionId, {
          field_values: payload.field_values,
          retained_attachment_ids: pages.filter((page) => page.id).map((page) => page.id),
        }, pages.filter((page) => !page.id))
        : await createBeritaAcaraRecord(payload, pages);
      showToast({
        message: isRevision ? "Revisi berhasil diajukan kembali." : `Berita acara ${record.ba_number} berhasil diajukan.`,
        variant: "success",
      });
      navigate(isRevision ? `/apps/berita-acara/${revisionId}` : "/apps/berita-acara");
    } catch (requestError) {
      setSubmitError(
        requestError.response?.data?.message ??
          "Berita acara gagal diajukan. Periksa kembali data kamu.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    const fields = type?.fields ?? [];
    const validationError = getBaRecordFormError(fields, fieldValues);
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    if (isRevision) {
      await submitRecord();
      return;
    }

    setSubmitting(true);
    try {
      const profile = await getMyProfile();
      if (!profile.signature_url) {
        setPendingSignatureSubmit(true);
        setShowSignatureModal(true);
        return;
      }
    } catch (requestError) {
      setSubmitError(requestError.response?.data?.message ?? "Profil gagal diperiksa.");
      return;
    } finally {
      setSubmitting(false);
    }

    await submitRecord();
  }

  function handleSignatureSaved() {
    setShowSignatureModal(false);
    if (!pendingSignatureSubmit) return;
    setPendingSignatureSubmit(false);
    submitRecord();
  }

  const canShowEditor = type?.is_ready && (!type.is_document_template || template);

  return (
    <div className="berita-acara-page">
      <PageHeader
        title={isRevision ? "Perbaiki Berita Acara" : "Buat Berita Acara"}
        description={isRevision ? "Perbaiki BA sesuai catatan verifikator." : "Lengkapi informasi untuk membuat berita acara baru."}
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Berita Acara", to: "/apps/berita-acara" },
          { label: isRevision ? "Perbaiki" : "Buat" },
        ]}
        backLabel="Kembali"
        onBack={() => navigate(isRevision ? `/apps/berita-acara/${revisionId}` : "/apps/berita-acara")}
      />

      {loading ? (
        <div className="ba-create-state" role="status">
          Memuat Type dan template Word...
        </div>
      ) : loadError ? (
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">{loadError}</p>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setRetry((value) => value + 1)}
          >
            Coba lagi
          </button>
        </div>
      ) : type && !type.is_ready ? (
        <div className="alert alert-warning" role="status">
          {type.reason ?? "Pengaturan Flow atau Mapping PIC untuk type ini belum siap."} Hubungi
          admin untuk melengkapi pengaturan.
        </div>
      ) : canShowEditor ? (
        <form onSubmit={handleSubmit} noValidate>
          <div className="ba-toolbar">
            {type.is_document_template && <div className="ba-view-switcher" role="group" aria-label="Mode tampilan">
              {VIEW_MODES.map((mode) => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.value}
                    type="button"
                    aria-pressed={viewMode === mode.value}
                    className={`ba-view-button ${viewMode === mode.value ? "active" : ""}`}
                    onClick={() => setViewMode(mode.value)}
                  >
                    <Icon size={16} strokeWidth={1.8} />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>}
            <button type="submit" className="ba-submit-button" disabled={submitting || processingAttachments}>
              <Send size={17} aria-hidden="true" />
              {submitting ? "Mengajukan..." : isRevision ? "Ajukan Ulang" : "Ajukan"}
            </button>
          </div>

          {isRevision && revisionNote && <div className="ba-create-revision-note"><strong>Catatan verifikator</strong><p>{revisionNote}</p></div>}
          {defaultWarning && <div className="alert alert-warning" role="status">{defaultWarning}</div>}
          {submitError && (
            <div className="alert alert-danger" role="alert">
              {submitError}
            </div>
          )}

          <BaAttachmentsInput
            attachments={attachments}
            onChange={setAttachments}
            onProcessingChange={setProcessingAttachments}
            disabled={submitting}
          />

          <div className={`ba-workspace ba-view-${viewMode}`}>
            {(!type.is_document_template || viewMode !== "preview") && (
              <section className="ba-panel">
                <div className="ba-panel-header">
                  <SquarePen size={16} />
                  <span>Editor</span>
                  {inputMode === "document" && (
                    <label className="ba-field-hints-toggle">
                      <input
                        type="checkbox"
                        role="switch"
                        checked={showFieldHints}
                        onChange={(event) => setShowFieldHints(event.target.checked)}
                      />
                      Tandai kolom
                    </label>
                  )}
                  {type.is_document_template && <label className="ba-input-mode">
                    Mode Pengisian
                    <select value={inputMode} onChange={(event) => setInputMode(event.target.value)}>
                      <option value="document">Dokumen</option>
                      <option value="form">Formulir</option>
                    </select>
                  </label>}
                </div>

                <div className="ba-pane">
                  {inputMode === "form" ? (
                    <BeritaAcaraForm
                      type={type}
                      fields={type.fields ?? []}
                      fieldValues={fieldValues}
                      onChange={handleChange}
                    />
                  ) : (
                    <BaDocumentEditor
                      steps={type.approval_steps}
                      template={template}
                      fields={type.fields ?? []}
                      valuesRef={valuesRef}
                      onChange={handleChange}
                      showFieldHints={showFieldHints}
                    />
                  )}
                </div>
              </section>
            )}

            {type.is_document_template && viewMode !== "editor" && (
              <section className="ba-panel">
                <div className="ba-panel-header">
                  <Eye size={16} />
                  <span>Preview</span>
                </div>
                <div className="ba-pane">
                  <BaWordPreview
                    template={template}
                    data={{ ...getBaDocumentData(type.fields ?? [], fieldValues, type.next_ba_number), ...revisionDocument?.names }}
                    signatures={revisionDocument?.signatures}
                    steps={type.approval_steps}
                  />
                  {attachments.flatMap((item) => item.pages.map((file, index) => (
                    <BaAttachmentPage key={`${item.id}-${index}`} file={file.url ? undefined : file} url={file.url}
                      index={index + 1} />
                  )))}
                </div>
              </section>
            )}
          </div>
          {!type.is_document_template && attachments.length > 0 && (
            <section className="ba-panel">
              <div className="ba-panel-header"><Eye size={16} /> Preview lampiran</div>
              <div className="ba-pane">
                {attachments.flatMap((item) => item.pages.map((file, index) => (
                  <BaAttachmentPage key={`${item.id}-${index}`} file={file.url ? undefined : file} url={file.url} index={index + 1} />
                )))}
              </div>
            </section>
          )}
        </form>
      ) : null}
      {showSignatureModal && (
        <ProfileSignatureModal
          onClose={() => {
            setShowSignatureModal(false);
            setPendingSignatureSubmit(false);
          }}
          onSaved={handleSignatureSaved}
        />
      )}
    </div>
  );
}
