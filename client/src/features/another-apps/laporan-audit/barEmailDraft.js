function formatDate(value) {
  if (!value) return "-";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "-" : new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  }).format(date);
}

export function getAuditEmailDraft(record, senderName) {
  const location = record.location?.name ?? "-";
  const type = record.type?.name ?? "-";
  const sections = [...(record.sections ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const blocks = sections.map((section, index) => {
    const response = record.responses?.find((item) => item.id === section.response_id);
    const lines = [
      `${index + 1}. ${section.section?.name ?? "Section"}`,
      `Laporan: ${section.report || "-"}`,
      `Rekomendasi: ${section.recommendation || "-"}`,
    ];
    if (response) lines.push(`Tanggapan PIC (${response.user?.name ?? "PIC"}): ${response.response || "-"}`);
    return lines.join("\n");
  });
  const review = record.review
    ? `Final Review\n${record.review.reviewer?.name ?? "PIC Auditor"}: ${record.review.review || "-"}`
    : "";
  return {
    subject: `${type} – ${location}`,
    body_text: [
      "Yth. Bapak/Ibu,",
      `Berikut kami sampaikan hasil audit ${location}.`,
      [
        "Laporan Audit Cabang & Depo",
        `Auditor: ${record.auditor?.name ?? "-"}`,
        `Cabang/Depo: ${location}`,
        `Periode: ${formatDate(record.start_visit_date)} – ${formatDate(record.end_visit_date)}`,
        `Tipe Audit: ${type}`,
      ].join("\n"),
      ...blocks,
      review,
      `Terima kasih.\n${senderName ?? record.auditor?.name ?? ""}`,
    ].filter(Boolean).join("\n\n"),
  };
}
