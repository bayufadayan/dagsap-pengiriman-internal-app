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
