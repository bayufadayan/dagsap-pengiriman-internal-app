import { renderAsync } from "docx-preview";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";

function formatTanggal(value) {
  if (!value) return "";

  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function getBaDocumentData(fields, fieldValues, baNumber) {
  return fields.reduce(
    (data, field) => ({
      ...data,
      [field.key]:
        field.type === "date"
          ? formatTanggal(fieldValues[field.key])
          : (fieldValues[field.key] ?? ""),
    }),
    { ba_number: baNumber },
  );
}

export async function renderBaDocument(template, data) {
  const doc = new Docxtemplater(new PizZip(template), {
    paragraphLoop: true,
    linebreaks: true,
  });
  doc.render(data);

  const blob = doc.getZip().generate({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const container = document.createElement("div");

  await renderAsync(blob, container, container, {
    className: "ba-docx",
    inWrapper: true,
    ignoreWidth: false,
    ignoreHeight: false,
    ignoreFonts: false,
    breakPages: true,
    useBase64URL: true,
  });

  return container;
}
