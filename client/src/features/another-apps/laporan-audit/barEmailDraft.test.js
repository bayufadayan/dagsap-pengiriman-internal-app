import assert from "node:assert/strict";
import { test } from "node:test";

import { getAuditEmailDraft } from "./barEmailDraft.js";

test("body menampilkan nama PIC dan mempertahankan baris bernomor", () => {
  const draft = getAuditEmailDraft({
    auditor: { name: "Bayu" }, location: { name: "Bogor" }, type: { name: "Audit Rutin" },
    start_visit_date: "2026-12-11", end_visit_date: "2026-12-13",
    sections: [
      { id: 2, sort_order: 2, section: { name: "Stok" }, response_id: 9 },
      { id: 1, sort_order: 1, section: { name: "Kas" }, report: "1. Selisih\n2. Bukti", response_id: 9 },
    ],
    responses: [{ id: 9, user: { name: "Andre" }, response: "1. Dicek\n2. Selesai" }],
    review: { reviewer: { name: "Radit" }, review: "Sesuai" },
  }, "Radit");
  assert.match(draft.subject, /Audit Rutin.*Bogor/);
  assert.match(draft.body_text, /1\. Kas[\s\S]*1\. Selisih\n2\. Bukti/);
  assert.equal(draft.body_text.match(/Tanggapan PIC \(Andre\)/g).length, 2);
  assert.match(draft.body_text, /1\. Dicek\n2\. Selesai/);
  assert.match(draft.body_text, /Terima kasih\.\nRadit/);
});

test("teks laporan dengan karakter HTML tetap tersedia untuk diedit", () => {
  const draft = getAuditEmailDraft({
    sections: [{ sort_order: 1, section: { name: "Kas" }, report: "Selisih < 10%" }],
  });
  assert.match(draft.body_text, /Selisih < 10%/);
});
