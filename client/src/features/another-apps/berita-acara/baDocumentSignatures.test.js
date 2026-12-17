import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";

import {
  addBaSignatureImages,
  createBaSignatureDateStamp,
  getBaApprovalDocumentData,
  insertBaSignatureGrid,
} from "./baDocumentSignatures.js";

test("grid tanda tangan membuat satu kolom per step sesuai flow", () => {
  const xml = '<w:document><w:body><w:p><w:r><w:t>__BA_SIGNATURE_GRID__</w:t></w:r></w:p></w:body></w:document>';
  const steps = [
    {
      label: "Dibuat Oleh,",
      name: "Bayu",
      position: "Auditor",
      decided_at: "2026-12-17T12:00:00Z",
      date_marker: "DATE_0",
      signature_url: "bayu.png",
      signature_marker: "SIGN_0",
    },
    { label: "Review & Check", name: "Andre" },
    { label: "Approval", name: "Rina" },
  ];
  const { xml: result, inserted } = insertBaSignatureGrid(xml, steps);
  assert.equal(inserted, true);
  assert.equal((result.match(/<w:tbl>/g) ?? []).length, 4);
  assert.equal((result.match(/<w:tr>/g) ?? []).length, 4);
  assert.match(result, /Review &amp; Check/);
  assert.match(result, /Dibuat Oleh,/);
  assert.match(result, /Review &amp; Check Oleh,/);
  assert.doesNotMatch(result, /Dibuat Oleh, Oleh,/);
  assert.match(result, /SIGN_0/);
  assert.match(result, /DATE_0/);
  assert.match(result, /Times New Roman/);
  assert.match(result, /w:jc w:val="left"[\s\S]*?SIGN_0/);
  assert.match(result, /w:jc w:val="right"[\s\S]*?DATE_0/);
  assert.match(result, /w:trHeight w:val="1100" w:hRule="exact"/);
  assert.match(result, /<w:gridCol w:w="\d+"\/><w:gridCol w:w="\d+"\/>/);
  assert.match(result, /Auditor/);
  assert.ok(result.indexOf("Bayu") < result.indexOf("Auditor"));
  assert.doesNotMatch(result, /__BA_SIGNATURE_GRID__/);
  assert.equal(insertBaSignatureGrid(xml, steps.slice(0, 2)).xml.match(/<w:tbl>/g).length, 3);
});

test("hanya tanda tangan approval yang disetujui masuk ke dokumen", () => {
  const result = getBaApprovalDocumentData([
    { step: { role: "creator", position: "Auditor" }, status: "approved", pic: { name: "Bayu" }, signature_url: "bayu.png" },
    { step: { role: "verificator" }, status: "approved", pic: { name: "Andre" }, signature_url: "andre.png" },
    { step: { role: "verificator" }, status: "pending", pic: { name: "Rina" } },
  ]);
  assert.deepEqual(result.names, { creator_name: "Bayu", verificator_1_name: "Andre", verificator_2_name: "Rina" });
  assert.deepEqual(result.signatures, { creator_signature: "bayu.png", verificator_1_signature: "andre.png" });
  assert.equal(result.steps[0].position, "Auditor");
});

test("tanggal tanda tangan dibuat sebagai PNG dengan susunan hari, tahun, dan bulan", () => {
  const originalDocument = globalThis.document;
  const text = [];
  const context = {
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    fillText(value, x, y) {
      text.push([value, x, y]);
    },
  };
  const canvas = {
    getContext: () => context,
    toDataURL: (type) => `data:${type};base64,AAAA`,
  };

  try {
    globalThis.document = { createElement: () => canvas };
    const stamp = createBaSignatureDateStamp("2026-12-17T12:00:00Z");
    assert.match(stamp, /^data:image\/png;base64,/);
    assert.deepEqual(text, [["17", 0, 15], ["26", 31, 22], ["12", 0, 42]]);
    assert.equal(context.font, '12px "Times New Roman", serif');
  } finally {
    globalThis.document = originalDocument;
  }
});

test("tanda tangan floating dan tanggal inline memakai relationship Word", async () => {
  const template = readFileSync(new URL("./berita-acara-template.docx", import.meta.url));
  const doc = new Docxtemplater(new PizZip(template), { nullGetter: () => "" });
  doc.render({ adminName: "__BA_SIGNATURE_0__" });
  const zip = doc.getZip();
  zip.file(
    "word/document.xml",
    zip.file("word/document.xml").asText().replace("__BA_SIGNATURE_0__", "__BA_SIGNATURE_0__ __BA_DATE_0__"),
  );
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
    await addBaSignatureImages(zip, [
      {
        marker: "__BA_SIGNATURE_0__",
        url: "signature.png",
        floating: true,
        alignment: "left",
        maxHeight: 52,
      },
      {
        marker: "__BA_DATE_0__",
        url: "date.svg",
        floating: false,
        maxWidth: 18,
        maxHeight: 16,
      },
    ]);
    assert.equal((zip.file("word/document.xml").asText().match(/<wp:anchor/g) ?? []).length, 1);
    assert.equal((zip.file("word/document.xml").asText().match(/<wp:inline/g) ?? []).length, 1);
    assert.match(zip.file("word/document.xml").asText(), /<wp:anchor/);
    assert.match(zip.file("word/document.xml").asText(), /<wp:align>left<\/wp:align>/);
    assert.match(zip.file("word/document.xml").asText(), /<wp:posOffset>0<\/wp:posOffset>/);
    assert.match(zip.file("word/document.xml").asText(), /<wp:wrapNone\/>/);
    const relationship = zip.file("word/_rels/document.xml.rels").asText().match(/Target="media\/(ba-signature-\d+\.png)"/);
    assert.ok(relationship);
    assert.ok(zip.file(`word/media/${relationship[1]}`));
    assert.match(zip.file("[Content_Types].xml").asText(), /ContentType="image\/png"/);
  } finally {
    Object.assign(globalThis, original);
  }
});
