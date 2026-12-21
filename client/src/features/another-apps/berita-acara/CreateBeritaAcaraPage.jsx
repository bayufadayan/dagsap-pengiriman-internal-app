import "./CreateBeritaAcaraPage.css";

import { Columns2, Eye, Send, SquarePen } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import useToast from "@/components/ui/toast/useToast";
import { getMyProfile } from "@/features/profile/api/profileApi";
import ProfileSignatureModal from "@/features/profile/components/ProfileSignatureModal";

import { createBaRecordPayload, getBaRecordFormError } from "./baRecordForm";
import BaAttachmentPage from "./BaAttachmentPage";
import BaAttachmentsInput from "./BaAttachmentsInput";
import { getBaDocumentData, renderBaDocument } from "./baWordDocument";
import BaWordPreview from "./BaWordPreview";
import { createBeritaAcaraRecord, getAvailableBaType } from "./beritaAcaraApi";

const VIEW_MODES = [
  { value: "editor", label: "Editor", icon: SquarePen },
  { value: "split", label: "Split", icon: Columns2 },
  { value: "preview", label: "Preview", icon: Eye },
];

const MAX_TEMPLATE_SIZE = 10 * 1024 * 1024;

function getEditorData(fields) {
  return fields.reduce(
    (data, field) => ({ ...data, [field.key]: `__BA_FIELD_${field.key}__` }),
    { ba_number: "__BA_SYSTEM_BA_NUMBER__" },
  );
}

function replaceDocumentFields(container, fields, values, onChange) {
  const markerFields = new Map(
    [
      ["__BA_SYSTEM_BA_NUMBER__", { key: "ba_number", label: "Nomor BA", required: true }],
      ...fields.map((field) => [`__BA_FIELD_${field.key}__`, field]),
    ],
  );
  const textNodes = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  const foundFields = new Set();
  const markerPattern = /__BA_SYSTEM_BA_NUMBER__|__BA_FIELD_([a-zA-Z0-9_]+)__/g;

  textNodes.forEach((node) => {
    const text = node.nodeValue ?? "";
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    let match = markerPattern.exec(text);

    while (match) {
      const marker = match[0];
      const field = markerFields.get(marker);
      if (!field) {
        match = markerPattern.exec(text);
        continue;
      }

      fragment.append(document.createTextNode(text.slice(cursor, match.index)));
      const isSystemField = field.key === "ba_number";
      const isSelect = field.type === "select";
      const isDate = field.type === "date";
      const input = document.createElement(isSelect ? "select" : isDate ? "input" : "span");
      input.className = isSystemField
        ? "ba-inline-output"
        : isSelect
          ? "ba-inline-select"
          : isDate
            ? "ba-inline-date"
            : "ba-inline-input";
      if (isSelect) {
        input.required = Boolean(field.required);
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = `Pilih ${field.label.toLowerCase()}`;
        input.append(placeholder);
        for (const option of field.options ?? []) {
          const element = document.createElement("option");
          element.value = option;
          element.textContent = option;
          input.append(element);
        }
      } else if (isDate) {
        input.type = "date";
        input.required = Boolean(field.required);
      } else {
        input.contentEditable = isSystemField ? "false" : "plaintext-only";
        input.spellcheck = false;
        if (!isSystemField) input.setAttribute("role", "textbox");
      }
      input.setAttribute(
        "aria-label",
        isSystemField
          ? "Nomor BA dibuat otomatis saat diajukan"
          : field.required
            ? `${field.label}, wajib diisi`
            : field.label,
      );
      input.dataset.baFieldKey = field.key;
      input.dataset.placeholder = isSystemField
        ? "Otomatis saat diajukan"
        : field.required
          ? `${field.label} *`
          : field.label;
      if (isSelect || isDate) input.value = values[field.key] ?? "";
      else input.textContent = values[field.key] ?? "";
      input.dataset.empty = String(isSelect || isDate ? !input.value : !input.textContent);
      input.dataset.fieldFilled = String(Boolean(
        isSelect || isDate ? input.value : input.textContent.trim(),
      ));
      if (!isSystemField && !isSelect && !isDate) input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") event.preventDefault();
      });
      if (!isSystemField) input.addEventListener(isSelect || isDate ? "change" : "input", () => {
        const value = isSelect || isDate ? input.value : input.textContent ?? "";
        input.dataset.empty = String(!value);
        input.dataset.fieldFilled = String(Boolean(value.trim()));
        container
          .querySelectorAll(`[data-ba-field-key="${field.key}"]`)
          .forEach((element) => {
            if (element === input) return;
            if (element.tagName === "SELECT" || element.type === "date") element.value = value;
            else element.textContent = value;
            element.dataset.empty = String(!value);
            element.dataset.fieldFilled = String(Boolean(value.trim()));
          });
        onChange(field.key, value);
      });
      fragment.append(input);
      foundFields.add(field.key);
      cursor = match.index + marker.length;
      match = markerPattern.exec(text);
    }

    markerPattern.lastIndex = 0;
    if (cursor) {
      fragment.append(document.createTextNode(text.slice(cursor)));
      node.replaceWith(fragment);
    }
  });

  return [...markerFields.values()]
    .filter((field) => field.key !== "ba_number" && !foundFields.has(field.key))
    .map((field) => field.label);
}

function BaDocumentEditor({ template, fields, steps, valuesRef, onChange, showFieldHints }) {
  const documentRef = useRef(null);
  const [error, setError] = useState("");
  const [missingFields, setMissingFields] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function renderEditor() {
      try {
        setError("");
        const container = await renderBaDocument(template, getEditorData(fields), {}, steps);
        if (cancelled) return;

        const missing = replaceDocumentFields(
          container,
          fields,
          valuesRef.current,
          onChange,
        );
        container.querySelectorAll("section.ba-docx").forEach((page) => {
          page.dataset.showFieldHints = String(showFieldHints);
        });
        documentRef.current?.replaceChildren(...container.childNodes);
        setMissingFields(missing);
      } catch (renderError) {
        console.error(renderError);
        if (!cancelled) setError("Template Word gagal dibuka atau placeholder tidak valid.");
      }
    }

    renderEditor();
    return () => {
      cancelled = true;
    };
  }, [fields, onChange, showFieldHints, steps, template, valuesRef]);

  return (
    <div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {missingFields.length > 0 && (
        <div className="alert alert-warning" role="status">
          Placeholder tidak ditemukan di template: {missingFields.join(", ")}. Kamu tetap bisa
          mengisi field tersebut melalui mode Formulir.
        </div>
      )}
      <div className="ba-docx-content" ref={documentRef} />
    </div>
  );
}

function BaFieldInput({ field, value, onChange }) {
  const fieldId = `ba-field-${field.key}`;
  const inputProps = {
    id: fieldId,
    className: "form-control",
    value: value ?? "",
    required: field.required,
    onChange: (event) => onChange(field.key, event.target.value),
    placeholder: `Masukkan ${field.label.toLowerCase()}`,
  };

  return (
    <label htmlFor={fieldId}>
      <span>
        {field.label} {field.required && <span className="text-danger">*</span>}
      </span>
      {field.type === "textarea" ? (
        <textarea {...inputProps} rows={3} />
      ) : field.type === "select" ? (
        <select {...inputProps} className="form-select">
          <option value="">Pilih {field.label.toLowerCase()}</option>
          {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input
          {...inputProps}
          type={field.type === "number" || field.type === "date" ? field.type : "text"}
          step={field.type === "number" ? "any" : undefined}
        />
      )}
    </label>
  );
}

function BeritaAcaraForm({ type, fields, fieldValues, onChange }) {
  return (
    <div className="ba-form">
      <div className="ba-form__heading">
        <h2>{type.name}</h2>
        <p>Isi kolom yang dibutuhkan.</p>
      </div>
      <div className="ba-form__fields">
        {fields.map((field) => (
          <BaFieldInput
            key={field.key}
            field={field}
            value={fieldValues[field.key]}
            onChange={onChange}
          />
        ))}
      </div>
    </div>
  );
}

export default function CreateBeritaAcaraPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const typeId = searchParams.get("type_id") ?? "";
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [type, setType] = useState(null);
  const [template, setTemplate] = useState(null);
  const [fieldValues, setFieldValues] = useState({});
  const [viewMode, setViewMode] = useState("split");
  const [inputMode, setInputMode] = useState("document");
  const [showFieldHints, setShowFieldHints] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [processingAttachments, setProcessingAttachments] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [pendingSignatureSubmit, setPendingSignatureSubmit] = useState(false);
  const valuesRef = useRef({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadTypeAndTemplate() {
      setLoading(true);
      setLoadError("");
      setType(null);
      setTemplate(null);
      setFieldValues({});
      valuesRef.current = {};

      if (!/^[1-9]\d*$/.test(typeId)) {
        setLoadError("Type Berita Acara belum dipilih. Kembali dan pilih type terlebih dahulu.");
        setLoading(false);
        return;
      }

      try {
        const selectedType = await getAvailableBaType(typeId, { signal: controller.signal });
        if (controller.signal.aborted) return;

        setType(selectedType);
        setInputMode(selectedType.is_document_template ? "document" : "form");
        setViewMode(selectedType.is_document_template ? "split" : "editor");
        if (!Array.isArray(selectedType.fields)) {
          throw new Error("Konfigurasi field pada Type Berita Acara tidak valid.");
        }
        const initialValues = Object.fromEntries(
          selectedType.fields.map((field) => [field.key, ""]),
        );
        valuesRef.current = { ...initialValues, ba_number: selectedType.next_ba_number };
        setFieldValues(initialValues);

        if (!selectedType.is_ready) return;
        if (!selectedType.is_document_template) return;
        if (!selectedType.template_url) {
          throw new Error("Template Word belum tersedia pada type ini.");
        }

        const response = await fetch(selectedType.template_url, { signal: controller.signal });
        if (!response.ok) throw new Error("File template Word gagal dimuat.");
        if (Number(response.headers.get("content-length")) > MAX_TEMPLATE_SIZE) {
          throw new Error("Ukuran template Word melebihi 10 MB.");
        }
        const file = await response.arrayBuffer();
        if (file.byteLength > MAX_TEMPLATE_SIZE) {
          throw new Error("Ukuran template Word melebihi 10 MB.");
        }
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
  }, [retry, typeId]);

  const handleChange = useCallback((field, value) => {
    valuesRef.current = { ...valuesRef.current, [field]: value };
    setFieldValues((previous) => ({ ...previous, [field]: value }));
  }, []);

  async function submitRecord() {
    setSubmitting(true);
    setSubmitError("");
    try {
      const record = await createBeritaAcaraRecord(
        createBaRecordPayload(typeId, type?.fields ?? [], fieldValues),
        attachments.flatMap((item) => item.pages),
      );
      showToast({
        message: `Berita acara ${record.ba_number} berhasil diajukan.`,
        variant: "success",
      });
      navigate("/apps/berita-acara");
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
        title="Buat Berita Acara"
        description="Lengkapi informasi untuk membuat berita acara baru."
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Berita Acara", to: "/apps/berita-acara" },
          { label: "Buat" },
        ]}
        backLabel="Kembali"
        onBack={() => navigate("/apps/berita-acara")}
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
          {/* <div className="ba-type-summary">
            <span>{type.code}</span>
            <strong>{type.name}</strong>
          </div> */}
          {/* <div className="alert alert-info py-2 px-3 mb-2" role="note">
            Nomor BA <strong>{type.next_ba_number}</strong> adalah kandidat dan dapat berubah
            jika pengajuan lain lebih dulu menggunakan nomor ini.
          </div> */}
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
              {submitting ? "Mengajukan..." : "Ajukan"}
            </button>
          </div>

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
                    data={getBaDocumentData(
                      type.fields ?? [],
                      fieldValues,
                      type.next_ba_number,
                    )}
                    steps={type.approval_steps}
                  />
                  {attachments.flatMap((item) => item.pages.map((file, index) => (
                    <BaAttachmentPage key={`${item.id}-${index}`} file={file}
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
                  <BaAttachmentPage key={`${item.id}-${index}`} file={file} index={index + 1} />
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
