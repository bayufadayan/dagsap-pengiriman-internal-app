const SIGNATURE_SLOT_TWIPS = 1100;

export function getBaApprovalDocumentData(approvals = []) {
  const names = {};
  const signatures = {};
  const steps = [];
  let verificator = 0;

  for (const approval of approvals) {
    const role = approval.step?.role;
    if (role !== "creator" && role !== "verificator") continue;
    const prefix = role === "creator" ? "creator" : `verificator_${++verificator}`;
    names[`${prefix}_name`] = approval.pic?.name ?? "";
    if (approval.status === "approved" && approval.signature_url) {
      signatures[`${prefix}_signature`] = approval.signature_url;
    }
    steps.push({
      label: approval.step?.label ?? (role === "creator" ? "Creator" : "Verificator"),
      name: approval.pic?.name ?? "",
      position: approval.step?.position ?? "",
      decided_at: approval.decided_at,
      signature_url: signatures[`${prefix}_signature`],
      signature_key: `${prefix}_signature`,
    });
  }

  return { names, signatures, steps };
}

export function createBaSignatureDateStamp(value) {
  const dateParts = Object.fromEntries(
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    })
      .formatToParts(new Date(value))
      .map(({ type, value: part }) => [type, part]),
  );
  const canvas = document.createElement("canvas");
  canvas.width = 48;
  canvas.height = 44;
  const context = canvas.getContext("2d");
  context.strokeStyle = "#111";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(30, 1);
  context.lineTo(11, 43);
  context.stroke();
  context.fillStyle = "#111";
  context.font = '12px "Times New Roman", serif';
  context.fillText(dateParts.day, 0, 15);
  context.fillText(dateParts.year, 31, 22);
  context.fillText(dateParts.month, 0, 42);
  return canvas.toDataURL("image/png");
}

function escapeXml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[character]);
}

export function insertBaSignatureGrid(xml, steps) {
  const marker = "__BA_SIGNATURE_GRID__";
  const section = [...xml.matchAll(/<w:sectPr\b[\s\S]*?<\/w:sectPr>/g)].at(-1)?.[0] ?? "";
  const width = Number(section.match(/<w:pgSz\b[^>]*w:w="(\d+)"/)?.[1] ?? 11906);
  const left = Number(section.match(/<w:pgMar\b[^>]*w:left="(\d+)"/)?.[1] ?? 1440);
  const right = Number(section.match(/<w:pgMar\b[^>]*w:right="(\d+)"/)?.[1] ?? 1440);
  const tableWidth = Math.max(1, width - left - right);
  const cellWidth = Math.floor(tableWidth / Math.max(1, steps.length));
  let inserted = false;
  const result = xml.replace(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g, (paragraph) => {
    if (!paragraph.includes(marker)) return paragraph;
    const content = [...paragraph.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)]
      .map((match) => match[1]).join("").trim();
    if (content !== marker || !steps.length) return paragraph.replace(marker, "");
    inserted = true;
    const line = (value) => `<w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/></w:rPr><w:t xml:space="preserve">${escapeXml(value)}</w:t></w:r></w:p>`;
    const signatureSlot = (signatureMarker, dateMarker) => {
      const slotWidth = Math.max(1, Math.min(cellWidth - 200, 1700));
      const signatureWidth = Math.floor(slotWidth * 0.75);
      const dateWidth = slotWidth - signatureWidth;
      return `<w:tbl><w:tblPr><w:tblW w:w="${slotWidth}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${signatureWidth}"/><w:gridCol w:w="${dateWidth}"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="${SIGNATURE_SLOT_TWIPS}" w:hRule="exact"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${signatureWidth}" w:type="dxa"/><w:vAlign w:val="top"/></w:tcPr><w:p><w:pPr><w:jc w:val="left"/><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(signatureMarker)}</w:t></w:r></w:p></w:tc><w:tc><w:tcPr><w:tcW w:w="${dateWidth}" w:type="dxa"/><w:vAlign w:val="top"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(dateMarker)}</w:t></w:r></w:p></w:tc></w:tr></w:tbl>`;
    };
    const cells = steps.map((step) => {
      const label = step.label?.trim() ?? "";
      const signatureLabel = /oleh,?$/i.test(label)
        ? `${label.replace(/,$/, "")},`
        : `${label} Oleh,`;
      const position = step.position ? line(step.position) : "";
      const dateMarker = step.decided_at && step.date_marker ? step.date_marker : " ";
      const signatureMarker = step.signature_url ? step.signature_marker : " ";
      return `<w:tc><w:tcPr><w:tcW w:w="${cellWidth}" w:type="dxa"/></w:tcPr>${line(signatureLabel)}${signatureSlot(signatureMarker, dateMarker)}${line(step.name)}${position}</w:tc>`;
    }).join("");
    return `<w:tbl><w:tblPr><w:tblW w:w="${tableWidth}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid>${steps.map(() => `<w:gridCol w:w="${cellWidth}"/>`).join("")}</w:tblGrid><w:tr>${cells}</w:tr></w:tbl>`;
  });
  return { xml: result, inserted, cellWidth };
}

async function loadSignatureImage(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Tanda tangan gagal dimuat. Periksa akses ke penyimpanan.");
  }
  if (!response.ok) throw new Error("Tanda tangan gagal dimuat.");

  const bitmap = await createImageBitmap(await response.blob());
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let left = canvas.width;
  let top = canvas.height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const index = (y * canvas.width + x) * 4;
      if (data[index + 3] < 10 || Math.min(data[index], data[index + 1], data[index + 2]) > 245) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left) throw new Error("Tanda tangan kosong.");

  left = Math.max(0, left - 4);
  top = Math.max(0, top - 4);
  const width = Math.min(canvas.width, right + 5) - left;
  const height = Math.min(canvas.height, bottom + 5) - top;
  const cropped = document.createElement("canvas");
  cropped.width = width;
  cropped.height = height;
  cropped.getContext("2d").drawImage(canvas, left, top, width, height, 0, 0, width, height);
  const blob = await new Promise((resolve) => cropped.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Tanda tangan gagal diproses.");
  return { bytes: await blob.arrayBuffer(), width, height };
}

function signatureDrawing(relationshipId, drawingId, width, height, maxWidth, {
  floating = false,
  alignment = "right",
  maxHeight = 60,
} = {}) {
  const scale = Math.min(maxWidth / width, maxHeight / height, 1);
  const cx = Math.round(width * scale * 9525);
  const cy = Math.round(height * scale * 9525);
  const graphic = `<wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${drawingId}" name="Tanda tangan ${drawingId}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="Tanda tangan"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="${relationshipId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`;
  const drawing = floating
    ? `<wp:anchor xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="251658240" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:align>${alignment}</wp:align></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>0</wp:posOffset></wp:positionV>${graphic.replace(`<wp:docPr id="${drawingId}"`, `<wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${drawingId}"`)}</wp:anchor>`
    : `<wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0">${graphic}</wp:inline>`;
  return `<w:drawing>${drawing}</w:drawing>`;
}

export async function addBaSignatureImages(zip, markers, maxWidth = 140) {
  let xml = zip.file("word/document.xml").asText();
  const used = markers.filter(({ marker }) => xml.includes(marker));
  if (!used.length) return;

  const relPath = "word/_rels/document.xml.rels";
  let relationships = zip.file(relPath)?.asText() ??
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  let contentTypes = zip.file("[Content_Types].xml").asText();
  if (!/<Default\b[^>]*Extension="png"/i.test(contentTypes)) {
    contentTypes = contentTypes.replace("</Types>", '<Default Extension="png" ContentType="image/png"/></Types>');
  }
  let relationshipNumber = Math.max(0, ...[...relationships.matchAll(/Id="rId(\d+)"/g)].map((match) => Number(match[1])));
  let drawingId = Math.max(0, ...[...xml.matchAll(/<wp:docPr\b[^>]*\bid="(\d+)"/g)].map((match) => Number(match[1])));

  for (const {
    marker,
    url,
    floating = false,
    alignment = "right",
    maxWidth: markerWidth = maxWidth,
    maxHeight = 60,
  } of used) {
    const image = await loadSignatureImage(url);
    let fileName;
    do {
      relationshipNumber++;
      fileName = `ba-signature-${relationshipNumber}.png`;
    } while (zip.file(`word/media/${fileName}`));
    const relationshipId = `rId${relationshipNumber}`;
    zip.file(`word/media/${fileName}`, image.bytes);
    relationships = relationships.replace(
      "</Relationships>",
      `<Relationship Id="${relationshipId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${fileName}"/></Relationships>`,
    );
    xml = xml.replace(/<w:t(\s[^>]*)?>([^<]*)<\/w:t>/g, (match, attributes = "", text) => {
      if (!text.includes(marker)) return match;
      const [before, after] = text.split(marker);
      const drawing = signatureDrawing(relationshipId, ++drawingId, image.width, image.height, markerWidth, {
        floating,
        alignment,
        maxHeight,
      });
      return `<w:t${attributes}>${before}</w:t></w:r><w:r>${drawing}</w:r><w:r><w:t xml:space="preserve">${after}</w:t>`;
    });
  }
  zip.file("word/document.xml", xml);
  zip.file(relPath, relationships);
  zip.file("[Content_Types].xml", contentTypes);
}
