function formatDate(value) {
  if (!value) return "-";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(date);
}

function formatSignatureLocation(value) {
  return (value?.trim() || "-").toLocaleLowerCase("id-ID")
    .replace(/(^|[^\p{L}\p{N}])\p{L}/gu, (letter) => letter.toLocaleUpperCase("id-ID"));
}

export function getAuditReportPdfData(record, origin) {
  const sections = [...(record.sections ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const sectionName = (section) => section.section?.name ?? "Section";
  const responses = (record.responses ?? []).filter((response) => response.submitted_at)
    .map((response) => ({
      id: response.id,
      name: response.user?.name ?? "PIC",
      position: response.user?.position || "-",
      location: formatSignatureLocation(response.user?.defaultLocation?.name),
      signatureUrl: response.signature_url ?? null,
      date: formatDate(response.submitted_at),
      text: response.response,
      sections: sections.filter((section) => section.response_id === response.id).map(sectionName),
    })).filter((response) => response.sections.length);
  return {
    id: record.id,
    auditor: record.auditor?.name ?? "-",
    auditorPosition: record.auditor?.position || "-",
    auditorLocation: formatSignatureLocation(record.auditor?.defaultLocation?.name),
    auditorSignatureUrl: record.auditor_signature_url ?? null,
    location: record.location?.name ?? "-",
    type: record.type?.name ?? "-",
    period: `${formatDate(record.start_visit_date)} – ${formatDate(record.end_visit_date)}`,
    completed: formatDate(record.completed_at),
    sections: sections.map((section) => ({
      id: section.id, name: sectionName(section), report: section.report,
      recommendation: section.recommendation,
    })),
    responses,
    review: record.review ? {
      name: record.review.reviewer?.name ?? "PIC Auditor",
      position: record.review.reviewer?.position || "-",
      location: formatSignatureLocation(record.review.reviewer?.defaultLocation?.name),
      signatureUrl: record.review.signature_url ?? null,
      text: record.review.review,
      date: formatDate(record.review.submitted_at),
    } : null,
    attachments: sections.flatMap((section) => (section.attachments ?? []).map((attachment) => ({
      id: attachment.id, name: attachment.file_name, section: sectionName(section),
      url: `${new URL(origin).origin}/apps/laporan-audit/${encodeURIComponent(record.id)}#bar-attachment-${encodeURIComponent(attachment.id)}`,
    }))),
  };
}
