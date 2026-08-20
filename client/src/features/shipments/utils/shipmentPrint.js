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

export async function printShipmentQr(shipment) {
  if (!shipment?.code) return;

  const printWindow = window.open("", "_blank", "width=860,height=720");

  if (!printWindow) return;

  printWindow.document.write("<p style='font-family:Arial;padding:24px'>Menyiapkan QR Code...</p>");
  const qrDataUrl = await generateQrDataUrl(shipment.code);
  printWindow.document.open();
  printWindow.document.write(buildPrintHtml(shipment, qrDataUrl));
  printWindow.document.close();
}
