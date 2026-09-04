import { escapeHtml } from "@/utils/formatters";
import { generateQrDataUrl } from "@/utils/qrCode";
import { getLocationName, getLocationSubtitle } from "./locationHelpers";

export function buildPrintHtml(shipment, qrDataUrl) {
  const items = Array.isArray(shipment?.items) ? shipment.items : [];

  let recipientAlias = "";

  if (shipment?.recipient_alias) {
    recipientAlias = `Panggilan: ${shipment?.recipient_alias}`;
  }

  return `
    <!doctype html>
    <html>
      <head>
        <title>QR Shipment ${escapeHtml(shipment?.code)}</title>
        <style>
          /* Seting ukuran kertas ke A5 Landscape */
          @page {
            size: A5 landscape;
            margin: 0;
          }
          
          * { box-sizing: border-box; }
          
          body {
            font-family: Arial, sans-serif;
            color: #1a2b4c;
            margin: 0;
            background: #e5e7eb; /* Background gelap saat di layar, pas diprint hilang */
            display: flex;
            justify-content: center;
          }

          .print-toolbar {
            position: fixed;
            z-index: 10;
            right: 20px;
            bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px;
            color: #1a2b4c;
            background: #ffffff;
            border: 1px solid #dbe7f5;
            border-radius: 10px;
            box-shadow: 0 12px 30px rgba(15, 39, 72, .16);
          }

          .print-toolbar span { max-width: 250px; font-size: 12px; line-height: 1.4; }
          .print-toolbar button {
            cursor: pointer;
            border: 0;
            border-radius: 7px;
            padding: 10px 14px;
            color: #ffffff;
            background: #2563eb;
            font-size: 13px;
            font-weight: 700;
            white-space: nowrap;
          }

          .sheet {
            background: #ffffff;
            width: 210mm; /* Lebar A5 Landscape */
            min-height: 148mm; /* Tinggi A5 Landscape */
            border-radius: 12px;
            overflow: hidden;
            margin: 20px auto;
            position: relative;
          }

          .stripe {
            height: 8px;
            background: repeating-linear-gradient(
              135deg,
              #1a2b4c 0 14px,
              #ffffff 14px 24px,
              #2563eb 24px 38px,
              #ffffff 38px 48px
            );
          }

          .content { padding: 24px; }
          
          /* Header cuma buat Title dan Deskripsi */
          .header {
            border-bottom: 1px solid #dbe7f5;
            padding-bottom: 16px;
            margin-bottom: 16px;
          }
          
          h1 { margin: 0 0 6px; font-size: 22px; }
          .code { font-size: 12px; letter-spacing: 1.4px; text-transform: uppercase; color: #2563eb; font-weight: 700; }
          .muted { font-size: 12px; opacity: .7; margin-top: 3px; }

          /* Layout tengah: Grid di kiri, QR di kanan */
          .middle-section {
            display: flex;
            gap: 20px;
            align-items: stretch;
          }
          
          .info-panel {
            flex: 1; /* Mengisi sisa ruang */
          }

          .qr-panel {
            width: 160px;
            flex-shrink: 0;
            border: 1px dashed #2563eb;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 10px;
            background: #f8fafc;
          }
          
          .qr-panel img { width: 140px; height: 140px; object-fit: contain; }

          /* Grid Box */
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .box {
            border: 1px solid #dbe7f5;
            border-radius: 8px;
            padding: 12px;
            min-height: 64px;
            background: #ffffff;
          }
          .label { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; opacity: .65; font-weight: 700; margin-bottom: 4px; }
          .value { font-size: 13px; font-weight: 700; }

          /* Items */
          .items { margin-top: 16px; }
          .item { border-top: 1px solid #dbe7f5; padding: 10px 0; font-size: 13px; }
          
          /* Pengaturan khusus saat mesin printer nyala */
          @media print {
            body { background: #ffffff; padding: 0; }
            .sheet { margin: 0; border-radius: 0; border: none; width: 100%; min-height: 100%; box-shadow: none; }
            .print-toolbar { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="stripe"></div>
          <div class="content">
            
            <div class="header">
              <div class="code">${escapeHtml(shipment?.code)}</div>
              <h1>QR Shipment</h1>
              <div class="muted">Cetak ini untuk kebutuhan scan dan identifikasi shipment.</div>
            </div>

            <div class="middle-section">
              <div class="info-panel">
                <div class="grid">
                  <div class="box">
                    <div class="label">Asal</div>
                    <div class="value">${escapeHtml(getLocationName(shipment?.originLocation))}</div>
                    <div class="muted">${escapeHtml(getLocationSubtitle(shipment?.originLocation))}</div>
                  </div>
                  <div class="box">
                    <div class="label">Tujuan</div>
                    <div class="value">${escapeHtml(getLocationName(shipment?.destinationLocation))}</div>
                    <div class="muted">${escapeHtml(getLocationSubtitle(shipment?.destinationLocation))}</div>
                  </div>
                  <div class="box">
                    <div class="label">Pengirim</div>
                    <div class="value">${escapeHtml(shipment?.sender_name)}</div>
                    <div class="muted">${escapeHtml(shipment?.sender_phone)}</div>
                  </div>
                  <div class="box">
                    <div class="label">Penerima</div>
                    <div class="value">${escapeHtml(shipment?.recipient_name)}</div>
                    <div class="muted">${escapeHtml(recipientAlias)}</div>
                  </div>
                </div>
              </div>
              
              <div class="qr-panel">
                ${qrDataUrl ? `<img src="${escapeHtml(qrDataUrl)}" alt="QR Shipment" />` : `<div class="code">${escapeHtml(shipment?.code)}</div>`}
              </div>
            </div>

            <div class="items">
              <div class="label" style="margin-bottom: 8px;">Daftar Barang</div>
              ${items.length
      ? items
        .map(
          (item, index) => `
                          <div class="item">
                            <strong>${String(index + 1).padStart(2, "0")}. ${escapeHtml(item?.item_name)}</strong>
                            <div class="muted">Qty ${escapeHtml(item?.quantity || 0)}${item?.description ? ` · ${escapeHtml(item.description)}` : ""}</div>
                          </div>
                        `,
        )
        .join("")
      : `<div class="item muted">Tidak ada item.</div>`
    }
            </div>
            
          </div>
        </div>
        <div class="print-toolbar">
          <span>Jika preview belum terbuka otomatis, gunakan tombol ini.</span>
          <button type="button" onclick="openPrintPreview()">Print Sekarang</button>
        </div>
        <script>
          function openPrintPreview() {
            window.focus();
            setTimeout(function () {
              window.print();
            }, 100);
          }

          window.addEventListener("afterprint", function () {
            setTimeout(function () {
              window.close();
            }, 250);
          });

          window.onload = function () {
            var images = document.images;
            var pendingImages = 0;

            function printWhenReady() {
              pendingImages -= 1;
              if (pendingImages <= 0) setTimeout(openPrintPreview, 350);
            }

            for (var index = 0; index < images.length; index += 1) {
              if (!images[index].complete) {
                pendingImages += 1;
                images[index].onload = printWhenReady;
                images[index].onerror = printWhenReady;
              }
            }

            if (pendingImages === 0) setTimeout(openPrintPreview, 350);
          };
        </script>
      </body>
    </html>
  `;
}

const PDF_PAGE_WIDTH = 1748;
const PDF_PAGE_HEIGHT = 1240;

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function fitText(context, value, x, y, maxWidth, initialSize, minimumSize = 24) {
  const text = String(value || "-");
  let fontSize = initialSize;

  do {
    context.font = `700 ${fontSize}px Arial, sans-serif`;
    if (context.measureText(text).width <= maxWidth) break;
    fontSize -= 2;
  } while (fontSize > minimumSize);

  context.fillText(text, x, y);
}

function drawInfoBox(context, { x, y, width, label, value, subtitle }) {
  roundedRect(context, x, y, width, 190, 18);
  context.fillStyle = "#ffffff";
  context.fill();
  context.strokeStyle = "#dbe7f5";
  context.lineWidth = 3;
  context.stroke();

  context.fillStyle = "#64748b";
  context.font = "700 20px Arial, sans-serif";
  context.fillText(label, x + 28, y + 44);

  context.fillStyle = "#1a2b4c";
  fitText(context, value, x + 28, y + 99, width - 56, 31);

  if (subtitle) {
    context.fillStyle = "#64748b";
    context.font = "500 21px Arial, sans-serif";
    fitText(context, subtitle, x + 28, y + 142, width - 56, 21, 17);
  }
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

function drawDocumentStripe(context) {
  const stripeColors = ["#1a2b4c", "#ffffff", "#2563eb", "#ffffff"];
  for (let x = -24, index = 0; x < PDF_PAGE_WIDTH + 24; x += 48, index += 1) {
    context.fillStyle = stripeColors[index % stripeColors.length];
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + 26, 0);
    context.lineTo(x + 2, 26);
    context.lineTo(x - 24, 26);
    context.closePath();
    context.fill();
  }
}

function createDocumentCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = PDF_PAGE_WIDTH;
  canvas.height = PDF_PAGE_HEIGHT;
  const context = canvas.getContext("2d");

  if (!context) throw new Error("Dokumen PDF tidak dapat dibuat.");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, PDF_PAGE_WIDTH, PDF_PAGE_HEIGHT);
  drawDocumentStripe(context);

  return { canvas, context };
}

function drawItemRows(context, items, startY, rowHeight = 82) {
  const contentX = 100;
  const contentWidth = PDF_PAGE_WIDTH - contentX * 2;

  items.forEach((item, index) => {
    const rowY = startY + index * rowHeight;
    context.fillStyle = "#dbe7f5";
    context.fillRect(contentX, rowY, contentWidth, 2);

    context.fillStyle = "#1a2b4c";
    context.font = "700 24px Arial, sans-serif";
    fitText(
      context,
      `${String(item.number).padStart(2, "0")}. ${item?.item_name || "-"}`,
      contentX,
      rowY + 35,
      contentWidth - 360,
      24,
      18,
    );

    context.fillStyle = "#64748b";
    context.font = "500 20px Arial, sans-serif";
    const itemDescription = `Qty ${item?.quantity || 0}${item?.description ? ` · ${item.description}` : ""}`;
    fitText(context, itemDescription, contentX, rowY + 65, contentWidth - 100, 20, 16);
  });
}

async function renderShipmentDocuments(shipment) {
  const { canvas, context } = createDocumentCanvas();

  const contentX = 100;
  const contentWidth = PDF_PAGE_WIDTH - contentX * 2;

  context.fillStyle = "#2563eb";
  context.font = "700 23px Arial, sans-serif";
  context.fillText(String(shipment?.code || "-").toUpperCase(), contentX, 105);

  context.fillStyle = "#1a2b4c";
  context.font = "700 48px Arial, sans-serif";
  context.fillText("QR Shipment", contentX, 163);

  context.fillStyle = "#64748b";
  context.font = "500 22px Arial, sans-serif";
  context.fillText("Cetak ini untuk kebutuhan scan dan identifikasi shipment.", contentX, 202);

  context.fillStyle = "#dbe7f5";
  context.fillRect(contentX, 232, contentWidth, 2);

  const infoX = contentX;
  const infoY = 274;
  const qrSize = 394;
  const panelGap = 42;
  const infoWidth = contentWidth - qrSize - panelGap;
  const infoBoxGap = 20;
  const infoBoxWidth = (infoWidth - infoBoxGap) / 2;

  const recipientSubtitle = shipment?.recipient_alias ? `Panggilan: ${shipment.recipient_alias}` : "";
  const infoBoxes = [
    {
      label: "ASAL",
      value: getLocationName(shipment?.originLocation),
      subtitle: getLocationSubtitle(shipment?.originLocation),
    },
    {
      label: "TUJUAN",
      value: getLocationName(shipment?.destinationLocation),
      subtitle: getLocationSubtitle(shipment?.destinationLocation),
    },
    { label: "PENGIRIM", value: shipment?.sender_name, subtitle: shipment?.sender_phone },
    { label: "PENERIMA", value: shipment?.recipient_name, subtitle: recipientSubtitle },
  ];

  infoBoxes.forEach((box, index) => {
    drawInfoBox(context, {
      ...box,
      x: infoX + (index % 2) * (infoBoxWidth + infoBoxGap),
      y: infoY + Math.floor(index / 2) * 210,
      width: infoBoxWidth,
    });
  });

  const qrX = infoX + infoWidth + panelGap;
  roundedRect(context, qrX, infoY, qrSize, 400, 20);
  context.fillStyle = "#f8fafc";
  context.fill();
  context.strokeStyle = "#2563eb";
  context.setLineDash([14, 10]);
  context.lineWidth = 3;
  context.stroke();
  context.setLineDash([]);

  const qrDataUrl = await generateQrDataUrl(shipment.code);
  if (qrDataUrl) {
    const qrImage = await loadImage(qrDataUrl);
    const qrImageSize = qrSize - 104;
    context.drawImage(qrImage, qrX + 52, infoY + 22, qrImageSize, qrImageSize);

    context.fillStyle = "#1a2b4c";
    context.textAlign = "center";
    fitText(
      context,
      String(shipment.code).toUpperCase(),
      qrX + qrSize / 2,
      infoY + 362,
      qrSize - 48,
      32,
      22,
    );
    context.textAlign = "left";
  } else {
    context.fillStyle = "#64748b";
    context.font = "600 24px Arial, sans-serif";
    context.textAlign = "center";
    context.fillText(String(shipment?.code || "QR tidak tersedia"), qrX + qrSize / 2, infoY + 205);
    context.textAlign = "left";
  }

  const items = Array.isArray(shipment?.items) ? shipment.items : [];
  const itemsY = 744;
  context.fillStyle = "#64748b";
  context.font = "700 21px Arial, sans-serif";
  context.fillText("DAFTAR BARANG", contentX, itemsY);

  const numberedItems = items.map((item, index) => ({ ...item, number: index + 1 }));
  const visibleItems = numberedItems.slice(0, 5);
  if (visibleItems.length === 0) {
    context.fillStyle = "#64748b";
    context.font = "500 23px Arial, sans-serif";
    context.fillText("Tidak ada item.", contentX, itemsY + 62);
  } else {
    drawItemRows(context, visibleItems, itemsY + 35);

    if (items.length > visibleItems.length) {
      context.fillStyle = "#64748b";
      context.font = "600 19px Arial, sans-serif";
      context.textAlign = "right";
      context.fillText("Daftar barang berlanjut ke halaman berikutnya", contentX + contentWidth, 1190);
      context.textAlign = "left";
    }
  }

  const canvases = [canvas];
  const remainingItems = numberedItems.slice(visibleItems.length);

  for (let offset = 0; offset < remainingItems.length; offset += 12) {
    const pageItems = remainingItems.slice(offset, offset + 12);
    const continuation = createDocumentCanvas();

    continuation.context.fillStyle = "#2563eb";
    continuation.context.font = "700 23px Arial, sans-serif";
    continuation.context.fillText(String(shipment?.code || "-").toUpperCase(), contentX, 105);

    continuation.context.fillStyle = "#1a2b4c";
    continuation.context.font = "700 42px Arial, sans-serif";
    continuation.context.fillText("Daftar Barang (lanjutan)", contentX, 163);

    continuation.context.fillStyle = "#64748b";
    continuation.context.font = "500 21px Arial, sans-serif";
    continuation.context.fillText(
      `Halaman ${canvases.length + 1} · ${items.length} item dalam shipment`,
      contentX,
      202,
    );

    continuation.context.fillStyle = "#dbe7f5";
    continuation.context.fillRect(contentX, 232, contentWidth, 2);
    drawItemRows(continuation.context, pageItems, 280, 76);
    canvases.push(continuation.canvas);
  }

  return canvases;
}

function canvasToJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Dokumen PDF gagal dibuat."))), "image/jpeg", 0.96);
  });
}

function buildPdf(images) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;

  const appendText = (value) => {
    const bytes = encoder.encode(value);
    chunks.push(bytes);
    length += bytes.length;
  };
  const appendBytes = (bytes) => {
    chunks.push(bytes);
    length += bytes.length;
  };
  const beginObject = (id) => {
    offsets[id] = length;
    appendText(`${id} 0 obj\n`);
  };

  appendText("%PDF-1.4\n%----\n");
  beginObject(1);
  appendText("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  beginObject(2);
  const pageIds = images.map((_, index) => 3 + index * 3);
  appendText(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${images.length} >>\nendobj\n`);

  const content = "q\n595.28 0 0 419.53 0 0 cm\n/Im0 Do\nQ\n";
  images.forEach(({ bytes, width, height }, index) => {
    const pageId = 3 + index * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;

    beginObject(pageId);
    appendText(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 419.53] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    );

    beginObject(contentId);
    appendText(`<< /Length ${encoder.encode(content).length} >>\nstream\n${content}endstream\nendobj\n`);

    beginObject(imageId);
    appendText(
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`,
    );
    appendBytes(bytes);
    appendText("\nendstream\nendobj\n");
  });

  const xrefOffset = length;
  const objectCount = 2 + images.length * 3;
  appendText(`xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= objectCount; id += 1) {
    appendText(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  appendText(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks, { type: "application/pdf" });
}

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
  URL.revokeObjectURL(objectUrl);
}

export async function downloadShipmentPdf(shipment) {
  if (!shipment?.code) return;

  const canvases = await renderShipmentDocuments(shipment);
  const images = await Promise.all(
    canvases.map(async (canvas) => {
      const jpegBlob = await canvasToJpeg(canvas);
      return {
        bytes: new Uint8Array(await jpegBlob.arrayBuffer()),
        width: canvas.width,
        height: canvas.height,
      };
    }),
  );
  const pdfBlob = buildPdf(images);
  saveBlob(pdfBlob, `${safeFilename(shipment.code)}.pdf`);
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
    if (typeof printWindow.print !== "function") {
      const error = new Error("Browser tidak mendukung fungsi print dari halaman ini.");
      error.code = "PRINT_UNSUPPORTED";
      throw error;
    }

    printWindow.document.write("<p style='font-family:Arial;padding:24px'>Menyiapkan dokumen print...</p>");
    const qrDataUrl = await generateQrDataUrl(shipment.code);

    if (printWindow.closed) {
      const error = new Error("Halaman preview print tertutup sebelum dokumen selesai dibuat.");
      error.code = "PRINT_WINDOW_CLOSED";
      throw error;
    }

    printWindow.document.open();
    printWindow.document.write(buildPrintHtml(shipment, qrDataUrl));
    printWindow.document.close();
  } catch (error) {
    if (!printWindow.closed) printWindow.close();
    throw error;
  }
}
