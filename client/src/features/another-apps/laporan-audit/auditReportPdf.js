import { createElement } from "react";

import companyLogo from "@/assets/logo-dagsap-memanjang.png";

async function imageDataUrl(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Gambar laporan gagal dimuat.");
  const objectUrl = URL.createObjectURL(await response.blob());
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function createAuditReportPdfBlob(record) {
  if (!record?.can_export_pdf || record.status !== "COMPLETED")
    throw new Error("Laporan belum dapat diekspor.");
  const [renderer, documentModule, dataModule, logo] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./AuditReportPdfDocument"),
    import("./auditReportPdfData"),
    imageDataUrl(companyLogo),
  ]);
  const data = dataModule.getAuditReportPdfData(record, window.location.origin);
  const urls = [data.auditorSignatureUrl, data.review?.signatureUrl, ...data.responses.map((item) => item.signatureUrl)].filter(Boolean);
  const signatures = Object.fromEntries(await Promise.all([...new Set(urls)].map(async (url) => [url, await imageDataUrl(url)])));
  return renderer.pdf(createElement(documentModule.default, { data, logo, signatures })).toBlob();
}

export async function downloadAuditReportPdf(record) {
  const blob = await createAuditReportPdfBlob(record);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Laporan-Audit-${record.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function printAuditReportPdf(record) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) throw new Error("Browser memblokir halaman print.");
  try {
    printWindow.document.title = "Menyiapkan laporan audit";
    printWindow.document.body.textContent = "Menyiapkan dokumen untuk print...";
    const blob = await createAuditReportPdfBlob(record);
    if (printWindow.closed) throw new Error("Halaman print sudah ditutup.");
    const url = URL.createObjectURL(blob);
    let requested = false;
    function requestPrint() {
      if (requested || printWindow.closed) return;
      requested = true;
      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        // PDF tetap tersedia melalui toolbar viewer browser.
      }
    }
    printWindow.addEventListener("load", () => window.setTimeout(requestPrint, 500), { once: true });
    printWindow.location.replace(url);
    window.setTimeout(requestPrint, 1500);
    window.setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (error) {
    if (!printWindow.closed) printWindow.close();
    throw error;
  }
}
