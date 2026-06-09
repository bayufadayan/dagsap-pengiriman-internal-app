import { formatDateTime } from "@/lib/utils/date";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || window.location.origin;

function resolveAssetUrl(url) {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) return url;

  try {
    return new URL(url, API_BASE_URL).href;
  } catch {
    return url;
  }
}

function sanitizeFileName(value) {
  return String(value || "resi-pengiriman")
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getRows(shipment) {
  const creator = shipment?.creator?.fullname || "-";
  const firstRoute = asArray(shipment?.routes)[0];

  return [
    ["Kode Resi", shipment?.shipment_code || "-"],
    ["Judul", shipment?.title || "-"],
    ["Pengirim", creator],
    ["Status", shipment?.status || "-"],
    ["Dibuat", formatDateTime(shipment?.createdAt)],
    ["Tujuan Pertama", firstRoute?.location?.name || "-"],
  ];
}

function wrapText(context, text, maxWidth) {
  const words = String(text || "-").split(" ");
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const testLine = line ? `${line} ${word}` : word;

    if (context.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  });

  if (line) lines.push(line);
  return lines;
}

function drawText(context, text, x, y, options = {}) {
  const { font = "28px Arial", color = "#111827", maxWidth, lineHeight = 34 } = options;

  context.font = font;
  context.fillStyle = color;

  if (!maxWidth) {
    context.fillText(String(text || "-"), x, y);
    return y + lineHeight;
  }

  const lines = wrapText(context, text, maxWidth);
  lines.forEach((line, index) => {
    context.fillText(line, x, y + index * lineHeight);
  });

  return y + lines.length * lineHeight;
}

function loadImage(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = resolveAssetUrl(url);
  });
}

function createPrintableHtml(shipment) {
  const items = asArray(shipment?.items);
  const routes = asArray(shipment?.routes);

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Resi ${shipment?.shipment_code || "Pengiriman"}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111827; margin: 0; background: #f3f4f6; }
    .page { max-width: 860px; margin: 24px auto; background: #fff; padding: 32px; border: 1px solid #e5e7eb; }
    .header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 2px solid #111827; padding-bottom: 18px; }
    .brand { font-size: 28px; font-weight: 800; letter-spacing: .08em; }
    .code { font-size: 16px; font-weight: 700; color: #1D72B8; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; margin-top: 24px; }
    .label { color: #6b7280; font-size: 12px; text-transform: uppercase; font-weight: 700; }
    .value { font-size: 15px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th, td { border: 1px solid #e5e7eb; padding: 10px; font-size: 13px; text-align: left; vertical-align: top; }
    th { background: #f9fafb; }
    .qr { width: 92px; height: 92px; object-fit: contain; }
    @media print { body { background: #fff; } .page { margin: 0; border: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="page">
    <button class="no-print" onclick="window.print()" style="float:right;margin-bottom:16px">Cetak / Simpan PDF</button>
    <div class="header">
      <div>
        <div class="brand">SPID</div>
        <div>Sistem Pengiriman Internal Dagsap</div>
      </div>
      <div style="text-align:right">
        <div class="label">Kode Resi</div>
        <div class="code">${shipment?.shipment_code || "-"}</div>
      </div>
    </div>

    <div class="grid">
      ${getRows(shipment)
        .map(
          ([label, value]) => `
            <div>
              <div class="label">${label}</div>
              <div class="value">${value}</div>
            </div>`,
        )
        .join("")}
    </div>

    <h3>Barang / Dokumen</h3>
    <table>
      <thead>
        <tr><th>Barang</th><th>Kode Item</th><th>Status</th><th>QR Code</th></tr>
      </thead>
      <tbody>
        ${items
          .map(
            (item) => `
              <tr>
                <td><b>${item.item_name || "-"}</b><br>${item.description || ""}</td>
                <td>${item.item_code || "-"}</td>
                <td>${item.status || "-"}</td>
                <td>${item.img_qrcode_url ? `<img class="qr" src="${resolveAssetUrl(item.img_qrcode_url)}" />` : "-"}</td>
              </tr>`,
          )
          .join("")}
      </tbody>
    </table>

    <h3>Rute Tujuan</h3>
    <table>
      <thead>
        <tr><th>Urutan</th><th>Lokasi</th><th>Penerima</th><th>Status</th></tr>
      </thead>
      <tbody>
        ${routes
          .map(
            (route) => `
              <tr>
                <td>${route.route_order || "-"}</td>
                <td><b>${route.location?.name || "-"}</b><br>${route.location?.address || ""}</td>
                <td>${
                  asArray(route.recipients)
                    .map((recipient) => recipient.name || recipient.recipientUser?.fullname || "-")
                    .join("<br>") || "-"
                }</td>
                <td>${route.status || "-"}</td>
              </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  </div>
</body>
</html>`;
}

export function printShipmentReceipt(shipment) {
  const printWindow = window.open("", "_blank", "noopener,noreferrer");

  if (!printWindow) return;

  printWindow.document.open();
  printWindow.document.write(createPrintableHtml(shipment));
  printWindow.document.close();
}

export async function downloadShipmentReceiptImage(shipment) {
  const items = asArray(shipment?.items);
  const routes = asArray(shipment?.routes);
  const qrImages = await Promise.all(items.map((item) => loadImage(item?.img_qrcode_url)));

  const width = 1080;
  const height = Math.max(1300, 820 + items.length * 180 + routes.length * 90);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);

  context.fillStyle = "#1D72B8";
  context.fillRect(0, 0, width, 180);
  drawText(context, "SPID", 64, 82, { font: "700 46px Arial", color: "#ffffff" });
  drawText(context, "Sistem Pengiriman Internal Dagsap", 64, 128, {
    font: "24px Arial",
    color: "#dbeafe",
  });
  drawText(context, shipment?.shipment_code || "-", 620, 98, {
    font: "700 32px Arial",
    color: "#ffffff",
    maxWidth: 390,
  });

  let y = 240;
  drawText(context, "RESI PENGIRIMAN", 64, y, { font: "700 34px Arial" });
  y += 54;

  getRows(shipment).forEach(([label, value]) => {
    drawText(context, label, 64, y, { font: "700 20px Arial", color: "#6b7280" });
    drawText(context, value, 290, y, { font: "24px Arial", color: "#111827", maxWidth: 700 });
    y += 46;
  });

  y += 28;
  drawText(context, "Barang / Dokumen", 64, y, { font: "700 30px Arial" });
  y += 38;

  if (items.length === 0) {
    drawText(context, "Tidak ada barang tercatat.", 64, y, {
      font: "24px Arial",
      color: "#6b7280",
    });
    y += 60;
  }

  items.forEach((item, index) => {
    context.strokeStyle = "#e5e7eb";
    context.lineWidth = 2;
    context.strokeRect(64, y, width - 128, 142);

    drawText(context, item.item_name || "-", 92, y + 42, { font: "700 24px Arial", maxWidth: 560 });
    drawText(context, item.item_code || "-", 92, y + 78, { font: "20px Arial", color: "#1D72B8" });
    drawText(context, item.status || "-", 92, y + 112, { font: "20px Arial", color: "#6b7280" });

    if (qrImages[index]) {
      context.drawImage(qrImages[index], width - 220, y + 22, 100, 100);
    } else {
      context.strokeStyle = "#d1d5db";
      context.strokeRect(width - 220, y + 22, 100, 100);
      drawText(context, "QR", width - 183, y + 82, { font: "18px Arial", color: "#9ca3af" });
    }

    y += 164;
  });

  y += 10;
  drawText(context, "Rute Tujuan", 64, y, { font: "700 30px Arial" });
  y += 42;

  routes.forEach((route) => {
    drawText(context, `Rute ${route.route_order || "-"}`, 64, y, {
      font: "700 22px Arial",
      color: "#1D72B8",
    });
    drawText(context, `${route.location?.name || "-"} • ${route.status || "-"}`, 190, y, {
      font: "22px Arial",
      color: "#111827",
      maxWidth: 820,
    });
    y += 42;
  });

  try {
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${sanitizeFileName(shipment?.shipment_code)}-resi.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch {
    printShipmentReceipt(shipment);
  }
}
