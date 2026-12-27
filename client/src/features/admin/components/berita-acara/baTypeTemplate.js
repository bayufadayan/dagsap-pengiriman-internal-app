import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";

export function isSystemField(key) {
  return /^(ba_number|signature_grid|creator_(signature|name)|verificator_\d+_(signature|name))$/.test(
    key,
  );
}

export function getLabelFromKey(key) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

export async function extractTemplateKeys(file) {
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

export function formatFileSize(size) {
  return size < 1024 * 1024
    ? `${(size / 1024).toFixed(0)} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function getTemplateFileName(templateUrl) {
  try {
    const fileName = new URL(templateUrl, window.location.origin).pathname.split("/").pop();
    return fileName ? decodeURIComponent(fileName) : "Template Word.docx";
  } catch {
    return "Template Word.docx";
  }
}
