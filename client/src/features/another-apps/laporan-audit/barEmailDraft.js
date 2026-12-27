function formatDate(value) {
  if (!value) return "-";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "-" : new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  }).format(date);
}

function letter(index) {
  let value = index + 1;
  let result = "";
  while (value > 0) {
    value -= 1;
    result = String.fromCharCode(65 + (value % 26)) + result;
    value = Math.floor(value / 26);
  }
  return result;
}

export function getAuditEmailDraft(record, senderName, origin = globalThis.location?.origin) {
  const location = record.location?.name ?? "-";
  const auditor = record.auditor?.name ?? "-";
  const type = record.type?.name ?? "-";
  const sections = [...(record.sections ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const blocks = sections.map((section, index) => {
    const attachments = (section.attachments ?? []).map((attachment) => {
      const url = origin && `${new URL(origin).origin}/apps/laporan-audit/${encodeURIComponent(record.id)}#bar-attachment-${encodeURIComponent(attachment.id)}`;
      return [attachment.file_name, url].filter(Boolean).join("\n");
    });
    return [
      `**${letter(index)}. ${section.section?.name ?? "Section"}**`,
      `Laporan:\n${section.report || "-"}`,
      `Rekomendasi:\n${section.recommendation || "-"}`,
      ...(attachments.length ? [`Lampiran:\n${attachments.join("\n")}`] : []),
    ].join("\n\n");
  });
  const responseIds = [...new Set(sections.map((section) => section.response_id).filter(Boolean))];
  const responses = responseIds.map((id) => {
    const response = record.responses?.find((item) => item.id === id);
    if (!response) return null;
    const assigned = sections.filter((section) => section.response_id === id);
    const roles = [...new Set(assigned.map((section) => section.responseRole?.name || section.section?.name).filter(Boolean))];
    return { name: response.user?.name ?? "PIC", role: roles.join(" & ") || "PIC", text: response.response || "-" };
  }).filter(Boolean);
  if (record.review) responses.push({
    name: record.review.reviewer?.name ?? "PIC Auditor", role: "PIC Auditor", text: record.review.review || "-",
  });
  const responseBlocks = responses.map((response, index) =>
    `**${letter(index)}. ${response.role} (${response.name})**\n${response.text}`,
  );
  const subjectLocation = /^(cabang|depo)\b/i.test(location) ? location : `Cabang ${location}`;
  return {
    subject: `Laporan Audit ${subjectLocation} - Audit oleh ${auditor}`,
    body_text: [
      "Yth. Bapak/Ibu,",
      `Berikut kami sampaikan hasil audit Cabang/Depo **${location}**.`,
      [
        "**Laporan Audit Cabang & Depo**",
        `Auditor: ${auditor}`,
        `Cabang/Depo: ${location}`,
        `Periode: ${formatDate(record.start_visit_date)} – ${formatDate(record.end_visit_date)}`,
        `Tipe Audit: ${type}`,
      ].join("\n"),
      ...blocks,
      ...(responseBlocks.length ? ["**Tanggapan PIC Terkait**", ...responseBlocks] : []),
      `Terima kasih.\n${senderName ?? record.auditor?.name ?? ""}`,
    ].join("\n\n"),
  };
}
