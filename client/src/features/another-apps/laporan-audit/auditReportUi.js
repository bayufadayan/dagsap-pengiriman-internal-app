export const auditStatusLabels = {
  DRAFT: "Draft",
  WAITING_RESPONSE: "Menunggu Tanggapan PIC",
  WAITING_REVIEW: "Menunggu Review",
  WAITING_FINAL_SUBMIT: "Menunggu Pengajuan Akhir",
  COMPLETED: "Selesai",
};

export function getAuditStatusClass(status) {
  if (status === "COMPLETED") return "completed";
  if (status === "DRAFT") return "draft";
  return "pending";
}

export function formatAuditPeriod(start, end) {
  if (!start && !end) return "Periode belum diisi";
  const formatter = new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
  const first = start ? new Date(`${start}T00:00:00Z`) : null;
  const last = end ? new Date(`${end}T00:00:00Z`) : null;
  const validFirst = first && !Number.isNaN(first.getTime());
  const validLast = last && !Number.isNaN(last.getTime());
  if (validFirst && validLast && first <= last) return formatter.formatRange(first, last);
  if (validFirst) return formatter.format(first);
  if (validLast) return formatter.format(last);
  return "Periode belum diisi";
}
