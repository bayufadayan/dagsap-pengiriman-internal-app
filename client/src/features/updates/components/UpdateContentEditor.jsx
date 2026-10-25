import "./UpdateContentEditor.css";

import { useId, useState } from "react";
import { Tab, Tabs } from "react-bootstrap";

import { CONTENT_SECTIONS } from "../helper/updatesHelper";
import UpdateMarkdown from "./UpdateMarkdown";

export default function UpdateContentEditor({ sections, onChange, disabled }) {
  const editorId = useId();
  const [active, setActive] = useState("general");
  const [preview, setPreview] = useState(false);
  const section = sections[active];
  const label = CONTENT_SECTIONS.find(({ key }) => key === active).label;
  function change(field, value) {
    onChange({ ...sections, [active]: { ...section, [field]: value } });
  }
  return (
    <section className="update-content-editor" aria-labelledby={`${editorId}-heading`}>
      <h2 id={`${editorId}-heading`}>Konten pembaruan</h2>
      <p>
        Isi konten Umum untuk semua penerima, atau konten khusus per role. Kosongkan kedua kolom
        jika blok tidak diperlukan.
      </p>
      <Tabs
        id={editorId}
        activeKey={active}
        onSelect={setActive}
        className="update-content-editor__tabs"
      >
        {CONTENT_SECTIONS.map(({ key, label: title }) => (
          <Tab key={key} eventKey={key} title={title}>
            {key === active && (
              <>
                <label htmlFor={`${editorId}-summary`}>Ringkasan {label}</label>
                <textarea
                  id={`${editorId}-summary`}
                  className="form-control"
                  rows={3}
                  maxLength={500}
                  value={section.summary}
                  onChange={(event) => change("summary", event.target.value)}
                  disabled={disabled}
                  aria-describedby={`${editorId}-summary-count`}
                />
                <p className="update-content-editor__counter" id={`${editorId}-summary-count`}>
                  {section.summary.length}/500 karakter · Ditampilkan pada announcement.
                </p>
                <div className="update-content-editor__toolbar">
                  <label htmlFor={`${editorId}-markdown`}>Markdown {label}</label>
                  <div role="group" aria-label="Tampilan editor">
                    <button
                      type="button"
                      className={`btn btn-sm ${!preview ? "btn-primary" : "btn-outline-primary"}`}
                      aria-pressed={!preview}
                      onClick={() => setPreview(false)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${preview ? "btn-primary" : "btn-outline-primary"}`}
                      aria-pressed={preview}
                      onClick={() => setPreview(true)}
                    >
                      Preview
                    </button>
                  </div>
                </div>
                {preview ? (
                  <div
                    className="update-content-editor__preview"
                    aria-label={`Preview Markdown ${label}`}
                  >
                    {section.markdown.trim() ? (
                      <UpdateMarkdown>{section.markdown}</UpdateMarkdown>
                    ) : (
                      <p>Isi Markdown pada mode Edit untuk melihat preview.</p>
                    )}
                  </div>
                ) : (
                  <textarea
                    id={`${editorId}-markdown`}
                    className="form-control update-content-editor__markdown"
                    rows={12}
                    maxLength={20000}
                    value={section.markdown}
                    onChange={(event) => change("markdown", event.target.value)}
                    disabled={disabled}
                    aria-describedby={`${editorId}-markdown-count`}
                  />
                )}
                <p className="update-content-editor__counter" id={`${editorId}-markdown-count`}>
                  {section.markdown.length}/20.000 karakter · Mendukung heading, daftar, tautan,
                  tabel, dan kode.
                </p>
              </>
            )}
          </Tab>
        ))}
      </Tabs>
    </section>
  );
}
