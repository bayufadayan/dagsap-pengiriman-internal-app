import { createElement } from "react";

import { generateQrDataUrl } from "@/utils/qrCode";

function safeFilename(value) {
  return String(value || "shipment").replace(/[^a-z0-9_-]+/gi, "-");
}

function saveBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
}

async function createShipmentPdfBlob(shipment) {
  if (!shipment?.code) {
    throw new Error("Kode shipment tidak tersedia.");
  }

  const [qrDataUrl, renderer, documentModule] = await Promise.all([
    generateQrDataUrl(shipment.code),
    import("@react-pdf/renderer"),
    import("../components/pdf/ShipmentPdfDocument"),
  ]);
  const ShipmentPdfDocument = documentModule.default;
  const document = createElement(ShipmentPdfDocument, {
    shipment,
    qrDataUrl,
  });

  return renderer.pdf(document).toBlob();
}

export async function downloadShipmentPdf(shipment) {
  const pdfBlob = await createShipmentPdfBlob(shipment);
  saveBlob(pdfBlob, `${safeFilename(shipment.code)}.pdf`);
}

export async function previewShipmentPdf(shipment) {
  if (!shipment?.code) return;

  const previewWindow = window.open("", "_blank");

  if (!previewWindow) {
    const error = new Error("Browser memblokir halaman preview PDF.");
    error.code = "PDF_PREVIEW_POPUP_BLOCKED";
    throw error;
  }

  try {
    previewWindow.document.write(
      "<p style='font-family:Arial;padding:24px'>Menyiapkan preview PDF...</p>",
    );

    const pdfBlob = await createShipmentPdfBlob(shipment);
    const objectUrl = URL.createObjectURL(pdfBlob);

    if (previewWindow.closed) {
      URL.revokeObjectURL(objectUrl);
      return;
    }

    previewWindow.location.replace(objectUrl);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch (error) {
    if (!previewWindow.closed) previewWindow.close();
    throw error;
  }
}

export async function printShipmentQr(shipment) {
  if (!shipment?.code) return;

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    const error = new Error("Browser memblokir halaman preview print.");
    error.code = "PRINT_POPUP_BLOCKED";
    throw error;
  }

  try {
    printWindow.document.write(
      "<p style='font-family:Arial;padding:24px'>Menyiapkan dokumen print...</p>",
    );

    const pdfBlob = await createShipmentPdfBlob(shipment);
    const objectUrl = URL.createObjectURL(pdfBlob);

    if (printWindow.closed) {
      URL.revokeObjectURL(objectUrl);
      const error = new Error(
        "Halaman preview print tertutup sebelum dokumen selesai dibuat.",
      );
      error.code = "PRINT_WINDOW_CLOSED";
      throw error;
    }

    let hasRequestedPrint = false;
    const requestPrint = () => {
      if (hasRequestedPrint || printWindow.closed) return;

      hasRequestedPrint = true;

      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        // PDF tetap terbuka agar pengguna dapat print dari toolbar browser.
      }
    };

    printWindow.addEventListener(
      "load",
      () => {
        setTimeout(requestPrint, 500);
      },
      { once: true },
    );
    printWindow.location.replace(objectUrl);

    // Sebagian PDF viewer browser tidak meneruskan event load ke window.
    setTimeout(requestPrint, 1_500);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch (error) {
    if (!printWindow.closed) printWindow.close();
    throw error;
  }
}
