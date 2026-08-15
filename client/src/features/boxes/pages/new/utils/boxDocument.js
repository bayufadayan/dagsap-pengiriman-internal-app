import { resolveAssetUrl } from "@/utils/assetHelpers";

const PAGE_WIDTH = 1748;
const PAGE_HEIGHT = 1240;

const STATUS_LABELS = {
  open: "Terbuka",
  locked: "Siap dijemput",
  picked_up: "Dibawa driver",
  in_transit: "Menuju lokasi",
  arrived: "Sampai lokasi",
  completed: "Selesai",
};

function getBoxName(box) {
  return box?.name?.trim() || "Box belum diberi nama";
}

function getStatusLabel(status) {
  return STATUS_LABELS[String(status || "").toLowerCase()] || status || "-";
}

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function drawFittedText(context, text, x, y, maxWidth, initialSize, minimumSize = 34) {
  let fontSize = initialSize;
  do {
    context.font = `700 ${fontSize}px Arial, sans-serif`;
    if (context.measureText(text).width <= maxWidth) break;
    fontSize -= 2;
  } while (fontSize > minimumSize);

  context.fillText(text, x, y);
}

async function loadQrImage(url) {
  if (!url) return null;

  try {
    const response = await fetch(url, { credentials: "include" });
    if (!response.ok) return null;
    const objectUrl = URL.createObjectURL(await response.blob());

    try {
      return await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = objectUrl;
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  }
}

export async function renderBoxDocument(box) {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const context = canvas.getContext("2d");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  context.fillStyle = "#123b73";
  context.fillRect(0, 0, PAGE_WIDTH, 26);
  context.fillStyle = "#d84747";
  context.fillRect(PAGE_WIDTH / 2, 0, PAGE_WIDTH / 2, 26);

  context.fillStyle = "#0b2f66";
  context.font = "700 34px Arial, sans-serif";
  context.fillText("DETAIL BOX", 100, 130);

  context.fillStyle = "#64748b";
  context.font = "500 24px Arial, sans-serif";
  context.fillText("Pindai QR untuk membuka data box", 100, 172);

  const qrPanelX = 100;
  const qrPanelY = 245;
  const qrPanelSize = 720;
  roundedRect(context, qrPanelX, qrPanelY, qrPanelSize, qrPanelSize, 28);
  context.fillStyle = "#f5f8fc";
  context.fill();
  context.strokeStyle = "#c7d6e8";
  context.lineWidth = 3;
  context.stroke();

  const qrUrl = resolveAssetUrl(box?.img_qrcode_url);
  const qrImage = await loadQrImage(qrUrl);
  if (qrImage) {
    context.drawImage(qrImage, qrPanelX + 60, qrPanelY + 60, qrPanelSize - 120, qrPanelSize - 120);
  } else {
    context.fillStyle = "#94a3b8";
    context.font = "600 26px Arial, sans-serif";
    context.textAlign = "center";
    context.fillText("QR Code tidak tersedia", qrPanelX + qrPanelSize / 2, qrPanelY + qrPanelSize / 2);
    context.textAlign = "left";
  }

  const detailX = 900;
  const detailWidth = 748;
  const detailRows = [
    ["NAMA BOX", getBoxName(box)],
    ["KODE BOX", box?.code || "-"],
    ["STATUS", getStatusLabel(box?.status)],
  ];

  detailRows.forEach(([label, value], index) => {
    const y = qrPanelY + index * 190;
    roundedRect(context, detailX, y, detailWidth, 160, 22);
    context.fillStyle = "#ffffff";
    context.fill();
    context.strokeStyle = "#dbe4ef";
    context.lineWidth = 3;
    context.stroke();

    context.fillStyle = "#64748b";
    context.font = "700 20px Arial, sans-serif";
    context.fillText(label, detailX + 28, y + 46);
    context.fillStyle = "#0f2748";
    drawFittedText(context, String(value), detailX + 28, y + 106, detailWidth - 56, 38, 24);
  });

  context.fillStyle = "#0f2748";
  drawFittedText(context, getBoxName(box), detailX, 870, detailWidth, 52);
  context.fillStyle = "#64748b";
  context.font = "600 30px Arial, sans-serif";
  context.fillText(box?.code || "-", detailX, 925);

  roundedRect(context, detailX, 990, detailWidth, 2, 1);
  context.fillStyle = "#dbe4ef";
  context.fill();

  context.fillStyle = "#64748b";
  context.font = "500 22px Arial, sans-serif";
  context.fillText("Dokumen ini dibuat dari menu Kelola Box.", detailX, 1055);

  return canvas;
}

function canvasToJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Dokumen gagal dibuat."))), "image/jpeg", 0.94);
  });
}

function buildPdf(jpegBytes, imageWidth, imageHeight) {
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
  appendText("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  beginObject(3);
  appendText("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 419.53] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n");

  const content = "q\n595.28 0 0 419.53 0 0 cm\n/Im0 Do\nQ\n";
  beginObject(4);
  appendText(`<< /Length ${encoder.encode(content).length} >>\nstream\n${content}endstream\nendobj\n`);

  beginObject(5);
  appendText(`<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
  appendBytes(jpegBytes);
  appendText("\nendstream\nendobj\n");

  const xrefOffset = length;
  appendText("xref\n0 6\n0000000000 65535 f \n");
  for (let id = 1; id <= 5; id += 1) {
    appendText(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  appendText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks, { type: "application/pdf" });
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

function safeFilename(value) {
  return String(value || "box").replace(/[^a-z0-9_-]+/gi, "-");
}

export async function downloadBoxDocument(box) {
  const canvas = await renderBoxDocument(box);
  const jpegBlob = await canvasToJpeg(canvas);
  const pdfBlob = buildPdf(new Uint8Array(await jpegBlob.arrayBuffer()), canvas.width, canvas.height);
  saveBlob(pdfBlob, `${safeFilename(box?.code)}.pdf`);
}

export async function printBoxDocument(box) {
  const popup = window.open("", "_blank", "width=850,height=980");
  if (!popup) throw new Error("Popup print diblokir browser.");

  popup.document.write("<p style='font-family:Arial;padding:24px'>Menyiapkan dokumen...</p>");
  const canvas = await renderBoxDocument(box);
  const imageUrl = canvas.toDataURL("image/png");
  popup.document.open();
  popup.document.write(`<!doctype html><html><head><title>${safeFilename(box?.code)}</title><style>*{box-sizing:border-box}body{margin:0;background:#fff}img{display:block;width:100%;height:auto}@page{size:A5 landscape;margin:0}@media print{body{margin:0}}</style></head><body><img src="${imageUrl}" alt="Detail box" onload="window.print()"></body></html>`);
  popup.document.close();
}
