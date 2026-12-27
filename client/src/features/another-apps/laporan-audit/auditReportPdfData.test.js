import assert from "node:assert/strict";
import { test } from "node:test";

import { getAuditReportPdfData } from "./auditReportPdfData.js";

test("mengurutkan section dan mengelompokkan satu tanggapan untuk beberapa section", () => {
  const data = getAuditReportPdfData({
    id: 7,
    sections: [
      { id: 2, sort_order: 2, section: { name: "Penjualan" }, response_id: 9, attachments: [] },
      { id: 1, sort_order: 1, section: { name: "Kas" }, response_id: 9,
        attachments: [{ id: 4, file_name: "Bukti.pdf" }] },
    ],
    responses: [{ id: 9, user: { name: "Andre" }, response: "Ditindaklanjuti", submitted_at: "2026-12-21" },
      { id: 10, response: "Draft", submitted_at: null }],
  }, "https://spid.example");
  assert.deepEqual(data.sections.map((section) => section.id), [1, 2]);
  assert.equal(data.responses.length, 1);
  assert.deepEqual(data.responses[0].sections, ["Kas", "Penjualan"]);
  assert.equal(data.attachments[0].url, "https://spid.example/apps/laporan-audit/7#bar-attachment-4");
  assert.equal(data.attachments[0].section, "Kas");
});

test("laporan tanpa lampiran tidak memiliki daftar lampiran", () => {
  const data = getAuditReportPdfData({ id: 1, sections: [], responses: [] }, "https://spid.example");
  assert.deepEqual(data.attachments, []);
});

test("PDF memakai posisi, lokasi dan tanda tangan dari tiap penandatangan", () => {
  const data = getAuditReportPdfData({
    id: 1, auditor: { name: "Auditor", position: "Audit", defaultLocation: { name: "GRAND WIJAYA" } },
    auditor_signature_url: "auditor.png", completed_at: "2026-12-23",
    sections: [{ id: 1, section: { name: "AR" }, response_id: 2 }],
    responses: [{ id: 2, user: { name: "PIC", position: "AR", defaultLocation: { name: "PABRIK SENTUL" } }, submitted_at: "2026-12-22", signature_url: "pic.png" }],
    review: { reviewer: { name: "Reviewer", position: "Supervisor", defaultLocation: { name: "BANDUNG BARAT" } }, submitted_at: "2026-12-23", signature_url: "review.png" },
  }, "https://spid.example");
  assert.equal(data.auditorLocation, "Grand Wijaya");
  assert.equal(data.responses[0].position, "AR");
  assert.equal(data.responses[0].location, "Pabrik Sentul");
  assert.equal(data.responses[0].signatureUrl, "pic.png");
  assert.equal(data.review.location, "Bandung Barat");
  assert.equal(data.review.signatureUrl, "review.png");
});
