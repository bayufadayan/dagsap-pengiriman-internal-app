import "./UpdateContentEditor.css";

import MDEditor, { commands } from "@uiw/react-md-editor/nohighlight";
import { Video } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Tab, Tabs } from "react-bootstrap";

import { insertUpdateVideo } from "../helper/insertUpdateVideo";
import { trapUpdateDialogFocus } from "../helper/updateDialogFocus";
import { CONTENT_SECTIONS } from "../helper/updatesHelper";
import UpdateMarkdown from "./UpdateMarkdown";

export default function UpdateContentEditor({ sections, onChange, disabled }) {
  const editorId = useId();
  const markdownRef = useRef(null);
  const [active, setActive] = useState("general");
  const section = sections[active];
  const label = CONTENT_SECTIONS.find(({ key }) => key === active).label;
  const videoCommand = {
    name: "video",
    keyCommand: "video",
    buttonProps: { "aria-label": "Sisipkan video", title: "Sisipkan video" },
    icon: <Video size={16} aria-hidden="true" />,
    execute: insertUpdateVideo,
  };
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
                <label
                  className="update-content-editor__markdown-label"
                  htmlFor={`${editorId}-markdown`}
                >
                  Markdown {label}
                </label>
                <div data-color-mode="light">
                  <MDEditor
                    ref={markdownRef}
                    value={section.markdown}
                    onChange={(value) => {
                      if (!disabled) change("markdown", value ?? "");
                    }}
                    preview="edit"
                    height={400}
                    visibleDragbar={false}
                    highlightEnable={false}
                    defaultTabEnable
                    onKeyDown={(event) => {
                      if (!markdownRef.current?.fullscreen) return;
                      if (event.key === "Escape") {
                        event.preventDefault();
                        markdownRef.current.dispatch({ fullscreen: false });
                      } else {
                        trapUpdateDialogFocus(event);
                      }
                    }}
                    commands={[...commands.getCommands(), videoCommand]}
                    commandsFilter={(command) =>
                      disabled
                        ? { ...command, buttonProps: { ...command.buttonProps, disabled: true } }
                        : command
                    }
                    textareaProps={{
                      id: `${editorId}-markdown`,
                      maxLength: 20000,
                      disabled,
                      "aria-describedby": `${editorId}-markdown-count`,
                    }}
                    components={{
                      preview: (source) =>
                        source.trim() ? (
                          <UpdateMarkdown>{source}</UpdateMarkdown>
                        ) : (
                          <p>Isi Markdown pada mode Edit untuk melihat preview.</p>
                        ),
                    }}
                  />
                </div>
                <p className="update-content-editor__counter" id={`${editorId}-markdown-count`}>
                  {section.markdown.length}/20.000 karakter · Gambar, GIF, dan video memakai URL.
                </p>
              </>
            )}
          </Tab>
        ))}
      </Tabs>
    </section>
  );
}
