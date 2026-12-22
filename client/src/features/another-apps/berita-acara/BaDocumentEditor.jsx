import "./BaDocumentEditor.css";

import { useEffect, useRef, useState } from "react";

import { renderBaDocument } from "./baWordDocument";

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

export default function BaDocumentEditor({ template, fields, steps, valuesRef, onChange, showFieldHints }) {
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

