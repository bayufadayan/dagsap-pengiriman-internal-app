import Docxtemplater from "docxtemplater";
import { LockKeyhole, Upload } from "lucide-react";
import PizZip from "pizzip";
import { Fragment, useEffect, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";

import {
  createBaType,
  updateBaType,
  uploadBaTypeTemplate,
} from "@/features/admin/api/berita-acara/adminBaTypeApi";

const fieldTypes = [
  ["string", "Text"],
  ["number", "Number"],
  ["date", "Date"],
  ["select", "Dropdown"],
  ["textarea", "Textarea"],
];

function isSystemField(key) {
  return /^(ba_number|signature_grid|creator_(signature|name)|verificator_\d+_(signature|name))$/.test(
    key,
  );
}

function getLabelFromKey(key) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

async function extractTemplateKeys(file) {
  const zip = new PizZip(await file.arrayBuffer());
  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
  const paths = Object.keys(zip.files).filter((path) =>
    /^word\/(document|header\d+|footer\d+|footnotes|endnotes)\.xml$/.test(path),
  );
  const text = paths.map((path) => doc.getFullText(path)).join(" ");
  return [
    ...new Set([...text.matchAll(/\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}/g)].map((match) => match[1])),
  ];
}

function formatFileSize(size) {
  return size < 1024 * 1024
    ? `${(size / 1024).toFixed(0)} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getTemplateFileName(templateUrl) {
  try {
    const fileName = new URL(templateUrl, window.location.origin).pathname.split("/").pop();
    return fileName ? decodeURIComponent(fileName) : "Template Word.docx";
  } catch {
    return "Template Word.docx";
  }
}

export default function BaTypeModal({ type, onClose, onSaved }) {
  const [code, setCode] = useState(type?.code?.toUpperCase() ?? "");
  const [name, setName] = useState(type?.name ?? "");
  const [numberPrefix, setNumberPrefix] = useState(type?.number_prefix ?? "");
  const [useDocument, setUseDocument] = useState(type?.is_document_template ?? false);
  const templateInputRef = useRef(null);
  const [templateFile, setTemplateFile] = useState(null);
  const [templatePreviewUrl, setTemplatePreviewUrl] = useState("");
  const [uploadedTemplate, setUploadedTemplate] = useState(null);
  const [templateFeedback, setTemplateFeedback] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [templateKeys, setTemplateKeys] = useState(null);
  const [fields, setFields] = useState(
    (type?.fields ?? []).map((field) => ({
      ...field,
      options: field.options ?? [],
      rowId: crypto.randomUUID(),
    })),
  );
  const [status, setStatus] = useState(type?.status ?? "draft");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (templatePreviewUrl) URL.revokeObjectURL(templatePreviewUrl);
    };
  }, [templatePreviewUrl]);

  function updateField(rowId, fieldName, value) {
    setFields((current) =>
      current.map((field) => (field.rowId === rowId ? { ...field, [fieldName]: value } : field)),
    );
  }

  function updateOption(rowId, optionIndex, value) {
    setFields((current) =>
      current.map((field) =>
        field.rowId === rowId
          ? {
              ...field,
              options: field.options.map((option, index) =>
                index === optionIndex ? value : option,
              ),
            }
          : field,
      ),
    );
  }

  function addField() {
    setFields((current) => [
      ...current,
      {
        rowId: crypto.randomUUID(),
        key: "",
        label: "",
        type: "string",
        options: [],
        required: false,
      },
    ]);
  }

  function changeDocumentMode(checked) {
    setUseDocument(checked);
    if (!checked) {
      setTemplateFile(null);
      setTemplatePreviewUrl("");
      setUploadedTemplate(null);
      setTemplateFeedback(null);
      setTemplateKeys(null);
    }
  }

  async function selectTemplate(event) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    setTemplateFile(file);
    setTemplatePreviewUrl(URL.createObjectURL(file));
    setUploadedTemplate(null);
    setTemplateFeedback(null);
    setTemplateKeys(null);
    setError("");

    if (!file.name.toLowerCase().endsWith(".docx")) {
      setTemplateFeedback({ tone: "warning", message: "Pilih file template berformat .docx." });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setTemplateFeedback({ tone: "warning", message: "Ukuran template maksimal 10 MB." });
      return;
    }

    setIsExtracting(true);
    try {
      const keys = await extractTemplateKeys(file);
      const hasBaNumber = keys.includes("ba_number");
      const hasBaNumberAlias = keys.includes("baNumber");
      const fieldKeys = keys.filter((key) => !isSystemField(key) && key !== "baNumber");
      setTemplateKeys(fieldKeys);
      setFields((current) => {
        const existingFields = new Map(current.map((field) => [field.key, field]));
        const newFields = fieldKeys
          .filter((key) => !existingFields.has(key))
          .map((key) => ({
            rowId: crypto.randomUUID(),
            key,
            label: getLabelFromKey(key),
            type: "string",
            required: false,
          }));
        return [...current, ...newFields];
      });

      if (hasBaNumberAlias) {
        setTemplateFeedback({
          tone: "warning",
          message:
            "Placeholder {baNumber} berbeda dari key sistem. Gunakan {ba_number} di template Word.",
        });
      } else if (hasBaNumber && fieldKeys.length === 0) {
        setTemplateFeedback({
          tone: "success",
          message: "Placeholder {ba_number} dikenali sebagai field sistem.",
        });
      } else if (fieldKeys.length === 0) {
        setTemplateFeedback({
          tone: "warning",
          message:
            "Tidak ada placeholder field yang ditemukan. Kamu bisa menambah field secara manual.",
        });
      } else {
        setTemplateFeedback({
          tone: "success",
          message: "Placeholder ditemukan; Key baru dan Label diisi otomatis.",
        });
      }
    } catch {
      setTemplateFeedback({
        tone: "warning",
        message: "Placeholder belum bisa dibaca. Kamu tetap bisa mengisi field secara manual.",
      });
    } finally {
      setIsExtracting(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    setError("");

    if (!/^BA\/[A-Z0-9.-]+(?:\/[A-Z0-9.-]+)*\/$/.test(numberPrefix.trim())) {
      setError("Prefix nomor BA harus seperti BA/PT.DEE/RFPJ/.");
      return;
    }
    if (useDocument && !templateFile && !type?.template_path) {
      setError("Pilih template Word berformat .docx terlebih dahulu.");
      return;
    }
    if (useDocument && templateFile && templateKeys === null) {
      setError("Template Word belum berhasil dibaca. Pilih file yang valid.");
      return;
    }
    if (templateFile && !templateFile.name.toLowerCase().endsWith(".docx")) {
      setError("Template harus berformat .docx.");
      return;
    }
    if (templateFile && templateFile.size > 10 * 1024 * 1024) {
      setError("Ukuran template maksimal 10 MB.");
      return;
    }

    const cleanFields = fields.map((field) => ({
      key: field.key.trim(),
      label: field.label.trim(),
      type: field.type,
      required: field.required,
      ...(field.type === "select" && { options: field.options.map((option) => option.trim()) }),
    }));
    if (cleanFields.some((field) => !field.key || !field.label)) {
      setError("Lengkapi key dan label pada setiap field.");
      return;
    }
    if (cleanFields.some((field) => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(field.key))) {
      setError(
        "Key field harus diawali huruf atau underscore dan hanya berisi huruf, angka, atau underscore.",
      );
      return;
    }
    if (cleanFields.some((field) => isSystemField(field.key))) {
      setError("Key sistem tidak dapat ditambahkan sebagai field manual.");
      return;
    }
    if (
      cleanFields.some(
        (field) =>
          field.type === "select" &&
          (!field.options.length ||
            field.options.some((option) => !option) ||
            new Set(field.options).size !== field.options.length),
      )
    ) {
      setError("Dropdown wajib memiliki opsi yang terisi dan tidak boleh duplikat.");
      return;
    }
    if (new Set(cleanFields.map((field) => field.key)).size !== cleanFields.length) {
      setError("Key field tidak boleh duplikat.");
      return;
    }

    setSaving(true);
    try {
      let imageManagementId = uploadedTemplate?.image_management_id;
      if (useDocument && templateFile && !imageManagementId) {
        const payload = new FormData();
        payload.append("file", templateFile);
        const result = await uploadBaTypeTemplate(payload);
        imageManagementId = result?.image_management_id;
        if (!imageManagementId)
          throw new Error("Template terunggah, tetapi ID file tidak ditemukan.");
        setUploadedTemplate(result);
      }

      const payload = {
        code: code.trim(),
        name: name.trim(),
        number_prefix: numberPrefix.trim(),
        fields: cleanFields,
        status,
        is_document_template: useDocument,
      };
      if (useDocument && imageManagementId) payload.image_management_id = imageManagementId;
      const result = type ? await updateBaType(type.id, payload) : await createBaType(payload);
      onSaved(result?.cleanup_warning);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? requestError.message ?? "Type gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }

  const templateAttachment = templateFile
    ? {
        href: uploadedTemplate?.image_url || templatePreviewUrl,
        fileName: templateFile.name,
        description: `${formatFileSize(templateFile.size)} · ${
          uploadedTemplate ? "Template terunggah" : isExtracting ? "Membaca placeholder..." : "DOCX"
        }`,
      }
    : type?.template_url
      ? {
          href: type.template_url,
          fileName: getTemplateFileName(type.template_url),
          description: "Template Word tersimpan",
        }
      : null;
  const missingKeys =
    templateKeys === null
      ? []
      : (type?.fields ?? []).map((field) => field.key).filter((key) => !templateKeys.includes(key));

  return (
    <Modal
      show
      centered
      size="lg"
      scrollable
      backdrop="static"
      onHide={saving ? undefined : onClose}
    >
      <form className="ba-type-modal__form" onSubmit={save}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>{type ? "Edit Type" : "Tambah Type"}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="ba-type-modal__body">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <div className="ba-type-modal__section">
            <div className="row g-3">
              <div className="col-md-5">
                <label className="form-label" htmlFor="ba-type-code">
                  Code *
                </label>
                <input
                  id="ba-type-code"
                  className="form-control"
                  required
                  maxLength={50}
                  placeholder="Contoh: BA-FAT"
                  value={code}
                  onChange={(event) => setCode(event.target.value.toUpperCase())}
                />
              </div>
              <div className="col-md-7">
                <label className="form-label" htmlFor="ba-type-name">
                  Nama Type *
                </label>
                <input
                  id="ba-type-name"
                  className="form-control"
                  required
                  maxLength={100}
                  placeholder="Contoh: Berita Acara FAT"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="ba-type-number-prefix">
                  Prefix Nomor BA *
                </label>
                <input
                  id="ba-type-number-prefix"
                  className="form-control"
                  required
                  maxLength={80}
                  placeholder="Contoh: BA/PT.DEE/RFPJ/"
                  value={numberPrefix}
                  onChange={(event) => setNumberPrefix(event.target.value.toUpperCase())}
                />
                <p className="ba-type-modal__hint">
                  Contoh nomor lengkap {numberPrefix || "BA/PT.DEE/RFPJ/"}2600001
                </p>
              </div>
              <div className="col-12">
                <label className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={useDocument}
                    disabled={saving || isExtracting}
                    onChange={(event) => changeDocumentMode(event.target.checked)}
                  />
                  <span className="form-check-label">Gunakan Template Dokumen</span>
                </label>
              </div>
              {useDocument && (
                <div className="col-12">
                  <label className="form-label" htmlFor="ba-type-template">
                    Template Word {!type && "*"}
                  </label>
                  <input
                    ref={templateInputRef}
                    id="ba-type-template"
                    className="visually-hidden"
                    type="file"
                    accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    aria-label="Pilih template Word DOCX"
                    disabled={saving || isExtracting}
                    onChange={selectTemplate}
                  />
                  {templateAttachment ? (
                    <div className="ba-type-modal__template-file">
                      <a
                        className="ba-type-modal__template-attachment"
                        href={templateAttachment.href || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={templateFile && !uploadedTemplate ? templateFile.name : undefined}
                        aria-label={`Buka file ${templateAttachment.fileName}`}
                      >
                        <span className="ba-type-modal__word-icon" aria-hidden="true">
                          W
                        </span>
                        <span className="ba-type-modal__template-details">
                          <strong title={templateAttachment.fileName}>
                            {templateAttachment.fileName}
                          </strong>
                          <span>{templateAttachment.description}</span>
                        </span>
                      </a>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        disabled={saving || isExtracting}
                        onClick={() => templateInputRef.current?.click()}
                      >
                        Ganti File
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="ba-type-modal__template-dropzone"
                      disabled={saving || isExtracting}
                      onClick={() => templateInputRef.current?.click()}
                    >
                      <Upload size={22} aria-hidden="true" />
                      <span>
                        <strong>Pilih file template Word</strong>
                        <small>Klik untuk memilih · DOCX · Maksimal 10 MB</small>
                      </span>
                    </button>
                  )}
                  {templateFeedback && (
                    <p
                      className={`ba-type-modal__template-feedback ba-type-modal__template-feedback--${templateFeedback.tone}`}
                      aria-live="polite"
                    >
                      {templateFeedback.message}
                    </p>
                  )}
                  {missingKeys.length > 0 && (
                    <p
                      className="ba-type-modal__template-feedback ba-type-modal__template-feedback--warning"
                      role="status"
                    >
                      Key lama tidak ditemukan di template baru: {missingKeys.join(", ")}. Periksa
                      Fields Template dan hapus jika sudah tidak diperlukan.
                    </p>
                  )}
                  {!templateFeedback && !templateFile && !type && (
                    <p className="ba-type-modal__hint">DOCX · Maksimal 10 MB</p>
                  )}
                  <p className="ba-type-modal__hint">
                    Letakkan {"{signature_grid}"} pada baris tersendiri di bawah tanggal. Kolom
                    tanda tangan mengikuti jumlah step Flow.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="ba-type-modal__section">
            <div className="ba-type-modal__section-heading">
              <div>
                <h3>Fields Template</h3>
                <p>Key digunakan untuk mencocokkan placeholder pada template Word.</p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={addField}
                disabled={saving}
              >
                Tambah Field
              </button>
            </div>

            <div className="table-responsive">
              <table className="table align-middle ba-type-modal__fields-table">
                <thead>
                  <tr>
                    <th scope="col">Key</th>
                    <th scope="col">Label</th>
                    <th scope="col">Tipe</th>
                    <th scope="col">Wajib</th>
                    <th scope="col">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="ba-type-modal__system-field">
                    <td>
                      <input
                        className="form-control"
                        value="ba_number"
                        readOnly
                        aria-label="Key sistem"
                      />
                    </td>
                    <td>
                      <input
                        className="form-control"
                        value="Nomor BA"
                        readOnly
                        aria-label="Label sistem"
                      />
                    </td>
                    <td>
                      <input
                        className="form-control"
                        value="Text"
                        readOnly
                        aria-label="Tipe sistem"
                      />
                    </td>
                    <td className="text-muted">Otomatis</td>
                    <td>
                      <span className="ba-type-modal__system-badge">
                        <LockKeyhole size={15} aria-hidden="true" />
                        Sistem
                      </span>
                    </td>
                  </tr>
                  {fields.map((field, index) => (
                    <Fragment key={field.rowId}>
                      <tr key={field.rowId}>
                        <td>
                          <input
                            className="form-control"
                            aria-label={`Key field ${index + 1}`}
                            required
                            maxLength={100}
                            placeholder="Contoh: customer_name"
                            value={field.key}
                            onChange={(event) =>
                              updateField(field.rowId, "key", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            className="form-control"
                            aria-label={`Label field ${index + 1}`}
                            required
                            maxLength={100}
                            placeholder="Contoh: Nama Customer"
                            value={field.label}
                            onChange={(event) =>
                              updateField(field.rowId, "label", event.target.value)
                            }
                          />
                        </td>
                        <td>
                          <select
                            className="form-select"
                            aria-label={`Tipe field ${index + 1}`}
                            value={field.type}
                            onChange={(event) =>
                              updateField(field.rowId, "type", event.target.value)
                            }
                          >
                            {fieldTypes.map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="text-center">
                          <input
                            className="form-check-input mt-0"
                            type="checkbox"
                            aria-label={`Field ${field.key || index + 1} wajib diisi`}
                            checked={field.required}
                            onChange={(event) =>
                              updateField(field.rowId, "required", event.target.checked)
                            }
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            aria-label={`Hapus field ${field.label || field.key || "baru"}`}
                            disabled={saving}
                            onClick={() =>
                              setFields((current) =>
                                current.filter((item) => item.rowId !== field.rowId),
                              )
                            }
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                      {field.type === "select" && (
                        <tr key={`${field.rowId}-options`}>
                          <td colSpan={5}>
                            <div className="ba-type-modal__select-options">
                              <strong>Opsi Dropdown</strong>
                              {field.options.map((option, optionIndex) => (
                                <div key={`${field.rowId}-option-${optionIndex}`}>
                                  <input
                                    className="form-control"
                                    aria-label={`Opsi ${optionIndex + 1} untuk ${field.label || field.key || "field"}`}
                                    maxLength={100}
                                    placeholder="Contoh: Disetujui"
                                    value={option}
                                    onChange={(event) =>
                                      updateOption(field.rowId, optionIndex, event.target.value)
                                    }
                                  />
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    disabled={saving}
                                    onClick={() =>
                                      updateField(
                                        field.rowId,
                                        "options",
                                        field.options.filter((_, i) => i !== optionIndex),
                                      )
                                    }
                                  >
                                    Hapus
                                  </button>
                                </div>
                              ))}
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary align-self-start"
                                disabled={saving}
                                onClick={() =>
                                  updateField(field.rowId, "options", [...field.options, ""])
                                }
                              >
                                Tambah Opsi
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="ba-type-status">
              Status
            </label>
            <select
              id="ba-type-status"
              className="form-select"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || isExtracting}>
            {isExtracting
              ? "Membaca DOCX..."
              : saving
                ? "Menyimpan..."
                : type
                  ? "Simpan Perubahan"
                  : "Simpan Type"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
