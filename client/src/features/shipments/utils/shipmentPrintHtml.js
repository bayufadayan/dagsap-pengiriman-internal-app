import { escapeHtml } from "@/utils/formatters";
import {
  getShipmentDocumentData,
  MAX_VISIBLE_SHIPMENT_ITEMS,
} from "./shipmentDocumentData";

function buildItemColumn(items, showQuantity) {
  return items
    .map(
      (item) => `
        <div class="item-row">
          <span class="checkbox"></span>
          <span class="item-name">${escapeHtml(item?.item_name || "-")}</span>
          ${
            showQuantity
              ? `<span class="item-quantity">| Qty ${escapeHtml(item?.quantity || 0)}</span>`
              : ""
          }
        </div>
      `,
    )
    .join("");
}

export function buildShipmentPrintHtml(shipment, qrDataUrl) {
  const {
    destination,
    itemColumns,
    itemCount,
    itemCountLabel,
    itemListTitle,
    legalRecipientName,
    notes,
    origin,
    recipient,
    sender,
    shipmentCode,
    showItemQuantity,
    visibleItems,
  } = getShipmentDocumentData(shipment);

  const hiddenItemsMessage =
    itemCount > MAX_VISIBLE_SHIPMENT_ITEMS
      ? `<span>- maksimal ${MAX_VISIBLE_SHIPMENT_ITEMS} ditampilkan</span>`
      : "";
  const itemsMarkup = visibleItems.length
    ? `
      <div class="item-columns">
        <div class="item-column">${buildItemColumn(itemColumns[0], showItemQuantity)}</div>
        <div class="item-column">${buildItemColumn(itemColumns[1], showItemQuantity)}</div>
      </div>
    `
    : `<div class="empty-items">Tidak ada item.</div>`;
  const legalNameMarkup = legalRecipientName
    ? `<div class="legal-name">Nama asli: <strong>${escapeHtml(legalRecipientName)}</strong></div>`
    : "";

  return `
    <!doctype html>
    <html lang="id">
      <head>
        <meta charset="utf-8" />
        <title>Shipment ${escapeHtml(shipmentCode)}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 0;
          }

          * { box-sizing: border-box; }

          html, body {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
          }

          body {
            color: #1a2b4c;
            background: #e5e7eb;
            font-family: Arial, sans-serif;
          }

          .sheet {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            background: #ffffff;
          }

          .label {
            width: 210mm;
            height: 148.5mm;
            padding: 6.35mm 9.525mm;
            overflow: hidden;
          }

          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 21.17mm;
            padding-bottom: 3.18mm;
            border-bottom: 0.35mm solid #1a2b4c;
          }

          .shipment-heading {
            flex: 1;
          }

          .eyebrow,
          .field-label,
          .notes-label,
          .items-title,
          .items-count,
          .qr-code,
          .legal-name,
          .item-quantity,
          .empty-items {
            color: #64748b;
          }

          .eyebrow {
            margin-bottom: 1.41mm;
            font-size: 7pt;
          }

          .shipment-code {
            font-size: 18pt;
            font-weight: 700;
            letter-spacing: 0.4pt;
          }

          .qr-group {
            display: flex;
            width: 21.87mm;
            align-items: center;
            flex-direction: column;
          }

          .qr-image,
          .qr-fallback {
            width: 16.58mm;
            height: 16.58mm;
          }

          .qr-image { object-fit: contain; }

          .qr-fallback {
            display: flex;
            align-items: center;
            justify-content: center;
            color: #64748b;
            background: #f8fafc;
            font-size: 6pt;
          }

          .qr-code {
            margin-top: 0.71mm;
            font-size: 5.5pt;
            text-align: center;
          }

          .route-section {
            display: flex;
            height: 27.52mm;
            gap: 9.88mm;
            padding-top: 3.88mm;
          }

          .route-column {
            flex: 1;
            min-width: 0;
          }

          .route-column--destination {
            padding-left: 8.47mm;
            border-left: 0.35mm solid #dbe7f5;
          }

          .field-group { margin-bottom: 2.82mm; }
          .field-label { margin-bottom: 0.71mm; font-size: 6.5pt; }

          .location-value,
          .person-value {
            overflow: hidden;
            color: #1a2b4c;
            font-weight: 700;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .location-value { font-size: 11pt; }
          .person-value { font-size: 9pt; }

          .legal-name {
            margin-top: 1.76mm;
            font-size: 6.5pt;
          }

          .legal-name strong { color: #1a2b4c; }

          .notes-section {
            display: flex;
            min-height: 10.94mm;
            padding: 2.12mm 0;
            border-top: 0.35mm solid #dbe7f5;
            border-bottom: 0.35mm solid #dbe7f5;
          }

          .notes-label {
            width: 16.93mm;
            padding-top: 0.35mm;
            flex-shrink: 0;
            font-size: 6.5pt;
          }

          .notes-value {
            display: -webkit-box;
            overflow: hidden;
            color: #1a2b4c;
            font-size: 7pt;
            line-height: 1.3;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
          }

          .items-section {
            padding-top: 3.18mm;
          }

          .items-heading {
            display: flex;
            align-items: center;
            gap: 1.41mm;
            margin-bottom: 1.76mm;
          }

          .items-title { font-size: 7pt; }
          .items-count { font-size: 6pt; }

          .item-columns {
            display: flex;
            gap: 8.82mm;
          }

          .item-column {
            flex: 1;
            min-width: 0;
          }

          .item-row {
            display: flex;
            align-items: center;
            height: 4.41mm;
            min-width: 0;
          }

          .checkbox {
            width: 2.82mm;
            height: 2.82mm;
            margin-right: 1.76mm;
            flex-shrink: 0;
            border: 0.42mm solid #64748b;
            border-radius: 0.53mm;
          }

          .item-name {
            max-width: 78%;
            overflow: hidden;
            flex-shrink: 1;
            color: #1a2b4c;
            font-size: 6.4pt;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .item-quantity {
            margin-left: 1.06mm;
            flex-shrink: 0;
            font-size: 6.2pt;
            white-space: nowrap;
          }

          .empty-items {
            padding: 1.76mm 0;
            font-size: 7pt;
          }

          .print-toolbar {
            position: fixed;
            right: 20px;
            bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 12px;
            color: #1a2b4c;
            background: #ffffff;
            border: 1px solid #dbe7f5;
            border-radius: 8px;
            box-shadow: 0 12px 30px rgba(15, 39, 72, 0.16);
            font-size: 12px;
          }

          .print-toolbar button {
            padding: 9px 13px;
            color: #ffffff;
            background: #2563eb;
            border: 0;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 700;
          }

          @media print {
            body { background: #ffffff; }
            .sheet { margin: 0; }
            .print-toolbar { display: none; }
          }
        </style>
      </head>
      <body>
        <main class="sheet">
          <section class="label">
            <header class="header">
              <div class="shipment-heading">
                <div class="eyebrow">Nomor Pengiriman</div>
                <div class="shipment-code">${escapeHtml(shipmentCode)}</div>
              </div>
              <div class="qr-group">
                ${
                  qrDataUrl
                    ? `<img class="qr-image" src="${escapeHtml(qrDataUrl)}" alt="QR Shipment" />`
                    : `<div class="qr-fallback">QR</div>`
                }
                <div class="qr-code">${escapeHtml(shipmentCode)}</div>
              </div>
            </header>

            <section class="route-section">
              <div class="route-column">
                <div class="field-group">
                  <div class="field-label">Asal</div>
                  <div class="location-value">${escapeHtml(origin)}</div>
                </div>
                <div>
                  <div class="field-label">Dari</div>
                  <div class="person-value">${escapeHtml(sender)}</div>
                </div>
              </div>

              <div class="route-column route-column--destination">
                <div class="field-group">
                  <div class="field-label">Tujuan</div>
                  <div class="location-value">${escapeHtml(destination)}</div>
                </div>
                <div>
                  <div class="field-label">Kepada</div>
                  <div class="person-value">${escapeHtml(recipient)}</div>
                  ${legalNameMarkup}
                </div>
              </div>
            </section>

            <section class="notes-section">
              <div class="notes-label">Catatan</div>
              <div class="notes-value">${escapeHtml(notes)}</div>
            </section>

            <section class="items-section">
              <div class="items-heading">
                <span class="items-title">${itemListTitle}</span>
                <span class="items-count">(${itemCountLabel})</span>
                ${hiddenItemsMessage}
              </div>
              ${itemsMarkup}
            </section>
          </section>
        </main>

        <div class="print-toolbar">
          <span>Jika dialog belum terbuka, gunakan tombol ini.</span>
          <button type="button" onclick="openPrintPreview()">Print sekarang</button>
        </div>

        <script>
          function openPrintPreview() {
            window.focus();
            setTimeout(function () { window.print(); }, 100);
          }

          window.addEventListener("afterprint", function () {
            setTimeout(function () { window.close(); }, 250);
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
