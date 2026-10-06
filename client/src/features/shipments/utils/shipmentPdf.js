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
    const doc = previewWindow.document;
    doc.documentElement.lang = "id";
    doc.documentElement.innerHTML = `
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Menyiapkan PDF...</title>
      <style>
        :root {
          color-scheme: light dark;
          --bg: #f4f7fa;
          --text: #17324f;
          --muted: #4a5d73;
          --track: #cfd9e4;
          --accent: #1f6feb;
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --bg: #0f1b2a;
            --text: #e8eef5;
            --muted: #a9b8c9;
            --track: #2b3d52;
            --accent: #6cb0ff;
          }
        }
        * { box-sizing: border-box; }
        html, body { height: 100%; margin: 0; }
        body {
          display: grid;
          place-items: center;
          padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
                   max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
          background: var(--bg);
          color: var(--text);
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        }
        .loader {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          max-width: 28rem;
          text-align: center;
        }
        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid var(--track);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.9s linear infinite;
        }
        .title {
          margin: 0;
          font-size: clamp(1.05rem, 0.95rem + 0.5vw, 1.25rem);
          font-weight: 600;
        }
        .hint {
          margin: 0;
          font-size: clamp(0.9rem, 0.85rem + 0.25vw, 1rem);
          line-height: 1.5;
          color: var(--muted);
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .spinner { animation-duration: 3s; }
        }
      </style>
    </head>
    <body>
      <main class="loader" role="status" aria-live="polite">
        <div class="spinner" aria-hidden="true"></div>
        <p class="title">Menyiapkan preview PDF...</p>
        <p class="hint">Mohon tunggu, halaman ini akan menampilkan PDF otomatis.</p>
      </main>
    </body>
  `;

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
    const doc = printWindow.document;
    doc.documentElement.lang = "id";
    doc.documentElement.innerHTML = `
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Menyiapkan Print...</title>
        <style>
          :root {
            color-scheme: light dark;
            --bg: #f4f7fa;
            --text: #17324f;
            --muted: #4a5d73;
            --track: #cfd9e4;
            --accent: #1f6feb;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: #0f1b2a;
              --text: #e8eef5;
              --muted: #a9b8c9;
              --track: #2b3d52;
              --accent: #6cb0ff;
            }
          }
          * { box-sizing: border-box; }
          html, body { height: 100%; margin: 0; }
          body {
            display: grid;
            place-items: center;
            padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
                    max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
            background: var(--bg);
            color: var(--text);
            font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          }
          .loader {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            max-width: 28rem;
            text-align: center;
          }
          .spinner {
            width: 40px;
            height: 40px;
            border: 4px solid var(--track);
            border-top-color: var(--accent);
            border-radius: 50%;
            animation: spin 0.9s linear infinite;
          }
          .title {
            margin: 0;
            font-size: clamp(1.05rem, 0.95rem + 0.5vw, 1.25rem);
            font-weight: 600;
          }
          .hint {
            margin: 0;
            font-size: clamp(0.9rem, 0.85rem + 0.25vw, 1rem);
            line-height: 1.5;
            color: var(--muted);
          }
          @keyframes spin { to { transform: rotate(360deg); } }
          @media (prefers-reduced-motion: reduce) {
            .spinner { animation-duration: 3s; }
          }
          @media print {
            body { background: #fff; color: #000; }
            .spinner { display: none; }
          }
        </style>
      </head>
      <body>
        <main class="loader" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true"></div>
          <p class="title">Menyiapkan dokumen untuk print...</p>
          <p class="hint">Mohon tunggu, dialog print akan muncul otomatis.</p>
        </main>
      </body>
    `;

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
