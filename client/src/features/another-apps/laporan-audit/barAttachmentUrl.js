const attachmentIdPattern = /^[1-9]\d{0,19}$/;
const reportPathPattern = /^\/apps\/laporan-audit\/[1-9]\d*$/;
const attachmentHashPattern = /^#bar-attachment-[1-9]\d{0,19}$/;

export function readAttachmentPreview(search) {
  const params = new URLSearchParams(search);
  const id = params.get("lampiran");
  if (!id || !attachmentIdPattern.test(id)) return null;
  const sheet = params.get("sheet");
  const hasControlCharacter = sheet && Array.from(sheet).some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127);
  return {
    id,
    full: params.get("tampilan") === "penuh",
    sheet: sheet && sheet.length <= 255 && !hasControlCharacter ? sheet : null,
  };
}

export function updateAttachmentPreview(search, changes) {
  const params = new URLSearchParams(search);
  for (const [name, value] of Object.entries(changes)) {
    if (value === null || value === undefined || value === "") params.delete(name);
    else params.set(name, String(value));
  }
  const result = params.toString();
  return result ? `?${result}` : "";
}

export function getAuditAttachmentReturnPath(from) {
  if (typeof from !== "string" || !from.startsWith("/") || from.startsWith("//") || from.includes("\\")) return null;
  const base = "https://audit.local";
  try {
    const url = new URL(from, base);
    if (url.origin !== base || !reportPathPattern.test(url.pathname)) return null;
    if (url.hash && !attachmentHashPattern.test(url.hash)) return null;
    const allowed = new Set(["lampiran", "tampilan", "sheet"]);
    if ([...url.searchParams.keys()].some((key) => !allowed.has(key) || url.searchParams.getAll(key).length !== 1)) return null;
    const preview = readAttachmentPreview(url.search);
    if (url.searchParams.has("lampiran") && !preview) return null;
    if (url.searchParams.has("tampilan") && (!preview || !["penuh", "normal"].includes(url.searchParams.get("tampilan")))) return null;
    if (url.searchParams.has("sheet") && (!preview || !preview.sheet)) return null;
    if (!preview && !attachmentHashPattern.test(url.hash)) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
