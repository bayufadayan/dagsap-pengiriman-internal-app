import { renderAsync } from "docx-preview";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";

import {
  addBaSignatureImages,
  createBaSignatureDateStamp,
  insertBaSignatureGrid,
} from "./baDocumentSignatures.js";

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

export async function renderBaDocument(template, data, signatures = {}, steps = []) {
  const doc = new Docxtemplater(new PizZip(template), {
    paragraphLoop: true,
    linebreaks: true,
    nullGetter: () => "",
  });
  const markers = Object.entries(signatures).map(([key, url], index) => ({
    key, url, marker: `__BA_SIGNATURE_${index}__`,
  }));
  doc.render({
    ...data,
    ...Object.fromEntries(markers.map(({ key, marker }) => [key, marker])),
    signature_grid: "__BA_SIGNATURE_GRID__",
  });
  const zip = doc.getZip();
  const documentXml = zip.file("word/document.xml").asText();
  const gridSteps = steps.map((step, index) => ({
    ...step,
    signature_marker: `__BA_GRID_SIGNATURE_${index}__`,
    date_marker: `__BA_GRID_DATE_${index}__`,
  }));
  const grid = insertBaSignatureGrid(documentXml, gridSteps);
  const hasGrid = documentXml.includes("__BA_SIGNATURE_GRID__");
  const missing = hasGrid
    ? (gridSteps.length && !grid.inserted ? ["signature_grid harus berada pada baris tersendiri"] : [])
    : markers.filter(({ marker }) => !documentXml.includes(marker)).map(({ key }) => key);
  zip.file("word/document.xml", grid.xml);
  const gridMarkers = gridSteps.flatMap((step) => [
    ...(step.signature_url
      ? [{
          marker: step.signature_marker,
          url: step.signature_url,
          floating: true,
          alignment: "left",
          maxHeight: 52,
        }]
      : []),
    ...(step.decided_at
      ? [{
          marker: step.date_marker,
          url: createBaSignatureDateStamp(step.decided_at),
          floating: false,
          maxWidth: 18,
          maxHeight: 16,
        }]
      : []),
  ]);
  if (hasGrid) {
    await addBaSignatureImages(zip, gridMarkers, Math.min(140, Math.max(1, Math.floor(grid.cellWidth / 15) - 12)));
  }
  await addBaSignatureImages(zip, markers);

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

  if (missing.length) {
    const warning = document.createElement("div");
    warning.className = "alert alert-warning";
    warning.setAttribute("role", "status");
    warning.textContent = `Periksa placeholder TTD di template: ${missing.join(", ")}.`;
    container.prepend(warning);
  }

  return container;
}
export async function loadBaTemplate(url, signal) {
  const maxSize = 10 * 1024 * 1024;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("File template Word gagal dimuat.");
  if (Number(response.headers.get("content-length")) > maxSize) {
    throw new Error("Ukuran template Word melebihi 10 MB.");
  }
  const file = await response.arrayBuffer();
  if (file.byteLength > maxSize) throw new Error("Ukuran template Word melebihi 10 MB.");
  return file;
}
