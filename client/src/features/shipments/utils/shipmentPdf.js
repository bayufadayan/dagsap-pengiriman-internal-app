import QRCode from "qrcode";
import { createElement } from "react";

const QR_OPTIONS = {
  errorCorrectionLevel: "H",
  margin: 2,
  width: 500,
  color: {
    dark: "#17324f",
    light: "#ffffff",
  },
};

function safeFilename(value) {
  return String(value || "shipment")
    .trim()
    .replace(/[^a-z0-9_-]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}

function saveBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}

async function generateQrDataUrl(code) {
  const value = String(code || "").trim();

  if (!value) {
    return "";
  }

  return QRCode.toDataURL(value, QR_OPTIONS);
}

export async function createShipmentPdfBlob({ shipment, items = [] }) {
  if (!shipment?.code) {
    throw new Error("Kode pengiriman tidak tersedia.");
  }

  /*
   * Dibuat lazy supaya @react-pdf/renderer
   * tidak ikut memberatkan initial bundle.
   */
  const [qrDataUrl, renderer, documentModule] = await Promise.all([
    generateQrDataUrl(shipment.code),

    import("@react-pdf/renderer"),

    import("../components/pdf/ShipmentPdfDocument"),
  ]);

  const ShipmentPdfDocument = documentModule.default;

  const pdfDocument = createElement(ShipmentPdfDocument, {
    shipment,
    items,
    qrDataUrl,
  });

  return renderer.pdf(pdfDocument).toBlob();
}

export async function downloadShipmentPdf({ shipment, items = [] }) {
  const blob = await createShipmentPdfBlob({
    shipment,
    items,
  });

  saveBlob(blob, `${safeFilename(shipment.code)}.pdf`);
}

export async function previewShipmentPdf({ shipment, items = [] }) {
  if (!shipment?.code) {
    return;
  }

  /*
   * Window harus dibuka sebelum await
   * supaya tidak dianggap popup oleh browser.
   */
  const previewWindow = window.open("", "_blank");

  if (!previewWindow) {
    const error = new Error("Browser memblokir halaman preview PDF.");

    error.code = "PDF_PREVIEW_POPUP_BLOCKED";

    throw error;
  }

  try {
    previewWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Menyiapkan PDF...</title>
        </head>

        <body
          style="
            margin:0;
            padding:24px;
            font-family:Arial,sans-serif;
            color:#17324f;
          "
        >
          Menyiapkan preview PDF...
        </body>
      </html>
    `);

    const blob = await createShipmentPdfBlob({
      shipment,
      items,
    });

    const objectUrl = URL.createObjectURL(blob);

    if (previewWindow.closed) {
      URL.revokeObjectURL(objectUrl);
      return;
    }

    previewWindow.location.replace(objectUrl);

    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 120000);
  } catch (error) {
    if (!previewWindow.closed) {
      previewWindow.close();
    }

    throw error;
  }
}

export async function printShipmentPdf({ shipment, items = [] }) {
  if (!shipment?.code) {
    return;
  }

  /*
   * Sama seperti preview:
   * buka window dulu sebelum async render.
   */
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    const error = new Error("Browser memblokir halaman print PDF.");

    error.code = "PDF_PRINT_POPUP_BLOCKED";

    throw error;
  }

  try {
    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Menyiapkan Print...</title>
        </head>

        <body
          style="
            margin:0;
            padding:24px;
            font-family:Arial,sans-serif;
            color:#17324f;
          "
        >
          Menyiapkan dokumen untuk print...
        </body>
      </html>
    `);

    const blob = await createShipmentPdfBlob({
      shipment,
      items,
    });

    const objectUrl = URL.createObjectURL(blob);

    if (printWindow.closed) {
      URL.revokeObjectURL(objectUrl);

      const error = new Error("Halaman print ditutup sebelum PDF selesai dibuat.");

      error.code = "PDF_PRINT_WINDOW_CLOSED";

      throw error;
    }

    let hasRequestedPrint = false;

    function requestPrint() {
      if (hasRequestedPrint || printWindow.closed) {
        return;
      }

      hasRequestedPrint = true;

      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        /*
         * Beberapa PDF viewer browser
         * menolak print() otomatis.
         *
         * PDF tetap dibiarkan terbuka
         * sehingga user masih bisa print
         * dari toolbar browser.
         */
      }
    }

    printWindow.addEventListener(
      "load",
      () => {
        window.setTimeout(requestPrint, 500);
      },
      {
        once: true,
      },
    );

    printWindow.location.replace(objectUrl);

    /*
     * Chromium PDF viewer kadang tidak
     * meneruskan event load.
     */
    window.setTimeout(requestPrint, 1500);

    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 120000);
  } catch (error) {
    if (!printWindow.closed) {
      printWindow.close();
    }

    throw error;
  }
}
