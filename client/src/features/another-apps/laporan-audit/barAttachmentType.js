export function getAttachmentKind(name = "") {
  const extension = name.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg"].includes(extension)) return "image";
  if (extension === "pdf") return "pdf";
  if (extension === "docx") return "word";
  if (extension === "doc") return "legacy-word";
  if (["xls", "xlsx"].includes(extension)) return "excel";
  return "other";
}

export function formatAttachmentSize(bytes) {
  if (bytes === null || bytes === undefined || bytes === "") return "";
  const size = Number(bytes);
  if (!Number.isFinite(size) || size < 0) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
