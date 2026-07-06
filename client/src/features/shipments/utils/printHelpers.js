import { resolveAssetUrl } from "@/utils/assetHelpers";
import { escapeHtml } from "@/utils/formatters";
import { getLocationName, getLocationSubtitle } from "./locationHelpers";

export function buildPrintHtml(shipment, qrUrl) {
    const items = Array.isArray(shipment?.items) ? shipment.items : [];

    return `
    <!doctype html>
    <html>
      <head>
        <title>QR Shipment ${escapeHtml(shipment?.code)}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: Arial, sans-serif;
            color: #1a2b4c;
            margin: 0;
            padding: 28px;
            background: #ffffff;
          }
          .sheet {
            border: 1px solid #dbe7f5;
            border-radius: 12px;
            overflow: hidden;
            max-width: 760px;
            margin: 0 auto;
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
          .header {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            align-items: flex-start;
            border-bottom: 1px solid #dbe7f5;
            padding-bottom: 18px;
            margin-bottom: 18px;
          }
          h1 { margin: 0 0 6px; font-size: 22px; }
          .code { font-size: 12px; letter-spacing: 1.4px; text-transform: uppercase; color: #2563eb; font-weight: 700; }
          .qr {
            width: 180px;
            height: 180px;
            border: 1px dashed #2563eb;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            overflow: hidden;
          }
          .qr img { width: 160px; height: 160px; object-fit: contain; }
          .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .box {
            border: 1px solid #dbe7f5;
            border-radius: 8px;
            padding: 12px;
            min-height: 64px;
          }
          .label { font-size: 10px; letter-spacing: 1px; text-transform: uppercase; opacity: .65; font-weight: 700; margin-bottom: 4px; }
          .value { font-size: 13px; font-weight: 700; }
          .muted { font-size: 12px; opacity: .7; margin-top: 3px; }
          .items { margin-top: 16px; }
          .item { border-top: 1px solid #dbe7f5; padding: 10px 0; font-size: 13px; }
          @media print {
            body { padding: 0; }
            .sheet { border-radius: 0; border: none; }
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="stripe"></div>
          <div class="content">
            <div class="header">
              <div>
                <div class="code">${escapeHtml(shipment?.code)}</div>
                <h1>QR Shipment</h1>
                <div class="muted">Cetak ini untuk kebutuhan scan dan identifikasi shipment.</div>
              </div>
              <div class="qr">
                ${qrUrl ? `<img src="${escapeHtml(qrUrl)}" alt="QR Shipment" />` : `<div class="code">${escapeHtml(shipment?.code)}</div>`}
              </div>
            </div>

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
                <div class="muted">${escapeHtml(shipment?.recipient_phone)}</div>
              </div>
            </div>

            <div class="items">
              <div class="label">Daftar Barang</div>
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
        <script>
          window.onload = function () {
            setTimeout(function () {
              window.print();
              window.close();
            }, 350);
          };
        </script>
      </body>
    </html>
  `;
}

export function printShipmentQr(shipment) {
    if (!shipment) return;

    const qrUrl = resolveAssetUrl(shipment?.img_qrcode_url);
    const printWindow = window.open("", "_blank", "width=860,height=720");

    if (!printWindow) return;

    printWindow.document.open();
    printWindow.document.write(buildPrintHtml(shipment, qrUrl));
    printWindow.document.close();
}