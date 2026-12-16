import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";

import { addBaSignatureImages, getBaApprovalDocumentData, insertBaSignatureGrid } from "./baDocumentSignatures.js";

test("grid tanda tangan membuat satu kolom per step sesuai flow", () => {
  const xml = '<w:document><w:body><w:p><w:r><w:t>__BA_SIGNATURE_GRID__</w:t></w:r></w:p></w:body></w:document>';
  const steps = [
    { label: "Creator", name: "Bayu", signature_url: "bayu.png", signature_marker: "SIGN_0" },
    { label: "Review & Check", name: "Andre" },
    { label: "Approval", name: "Rina" },
  ];
  const { xml: result, inserted } = insertBaSignatureGrid(xml, steps);
  assert.equal(inserted, true);
  assert.equal((result.match(/<w:tc>/g) ?? []).length, 3);
  assert.match(result, /Review &amp; Check/);
  assert.match(result, /SIGN_0/);
  assert.doesNotMatch(result, /__BA_SIGNATURE_GRID__/);
  assert.equal(insertBaSignatureGrid(xml, steps.slice(0, 2)).xml.match(/<w:tc>/g).length, 2);
});

test("hanya tanda tangan approval yang disetujui masuk ke dokumen", () => {
  const result = getBaApprovalDocumentData([
    { step: { role: "creator" }, status: "approved", pic: { name: "Bayu" }, signature_url: "bayu.png" },
    { step: { role: "verificator" }, status: "approved", pic: { name: "Andre" }, signature_url: "andre.png" },
    { step: { role: "verificator" }, status: "pending", pic: { name: "Rina" } },
  ]);
  assert.deepEqual(result.names, { creator_name: "Bayu", verificator_1_name: "Andre", verificator_2_name: "Rina" });
  assert.deepEqual(result.signatures, { creator_signature: "bayu.png", verificator_1_signature: "andre.png" });
});

test("tanda tangan disisipkan sebagai gambar dan relationship Word", async () => {
  const template = readFileSync(new URL("./berita-acara-template.docx", import.meta.url));
  const doc = new Docxtemplater(new PizZip(template), { nullGetter: () => "" });
  doc.render({ adminName: "__BA_SIGNATURE_0__" });
  const zip = doc.getZip();
  const original = { fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap, document: globalThis.document };
  try {
    globalThis.fetch = async () => ({ ok: true, blob: async () => new Blob() });
    globalThis.createImageBitmap = async () => ({ width: 2, height: 2, close() {} });
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({
          drawImage() {},
          getImageData: () => ({ data: new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]) }),
        }),
        toBlob: (callback) => callback(new Blob(["png"], { type: "image/png" })),
      }),
    };
    await addBaSignatureImages(zip, [{ marker: "__BA_SIGNATURE_0__", url: "signature.png" }]);
    assert.match(zip.file("word/document.xml").asText(), /<w:drawing>/);
    const relationship = zip.file("word/_rels/document.xml.rels").asText().match(/Target="media\/(ba-signature-\d+\.png)"/);
    assert.ok(relationship);
    assert.ok(zip.file(`word/media/${relationship[1]}`));
    assert.match(zip.file("[Content_Types].xml").asText(), /ContentType="image\/png"/);
  } finally {
    Object.assign(globalThis, original);
  }
});
