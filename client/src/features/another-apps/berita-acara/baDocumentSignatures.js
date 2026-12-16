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
      decided_at: approval.decided_at,
      signature_url: signatures[`${prefix}_signature`],
      signature_key: `${prefix}_signature`,
    });
  }

  return { names, signatures, steps };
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
    const line = (value) => `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(value)}</w:t></w:r></w:p>`;
    const cells = steps.map((step) => {
      const date = step.decided_at
        ? new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(step.decided_at))
        : "";
      return `<w:tc><w:tcPr><w:tcW w:w="${cellWidth}" w:type="dxa"/></w:tcPr>${line(step.label)}${line(date)}${line(step.signature_url ? step.signature_marker : " ")}${line(step.name)}</w:tc>`;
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

function signatureDrawing(relationshipId, drawingId, width, height, maxWidth) {
  const scale = Math.min(maxWidth / width, 60 / height, 1);
  const cx = Math.round(width * scale * 9525);
  const cy = Math.round(height * scale * 9525);
  return `<w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${drawingId}" name="Tanda tangan ${drawingId}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="Tanda tangan"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="${relationshipId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`;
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

  for (const { marker, url } of used) {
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
      const drawing = signatureDrawing(relationshipId, ++drawingId, image.width, image.height, maxWidth);
      return `<w:t${attributes}>${before}</w:t></w:r><w:r>${drawing}</w:r><w:r><w:t xml:space="preserve">${after}</w:t>`;
    });
  }
  zip.file("word/document.xml", xml);
  zip.file(relPath, relationships);
  zip.file("[Content_Types].xml", contentTypes);
}
