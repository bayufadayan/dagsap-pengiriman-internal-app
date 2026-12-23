import assert from "node:assert/strict";
import { test } from "node:test";

import { getAuditEmailDraft } from "./barEmailDraft.js";

test("body menampilkan nama PIC dan mempertahankan baris bernomor", () => {
  const draft = getAuditEmailDraft({
    id: 42, auditor: { name: "Bayu" }, location: { name: "Bogor" }, type: { name: "Audit Rutin" },
    start_visit_date: "2026-12-11", end_visit_date: "2026-12-13",
    sections: [
      { id: 2, sort_order: 2, section: { name: "Stok" }, responseRole: { name: "PIC Stock" }, response_id: 9 },
      { id: 1, sort_order: 1, section: { name: "Kas" }, responseRole: { name: "PIC Kas" }, report: "1. Selisih\n2. Bukti", response_id: 9,
        attachments: [{ id: 7, file_name: "Bukti.pdf" }] },
    ],
    responses: [{ id: 9, user: { name: "Andre" }, response: "1. Dicek\n2. Selesai" }],
    review: { reviewer: { name: "Radit" }, review: "Sesuai" },
  }, "Radit", "https://spid.example");
  assert.equal(draft.subject, "Laporan Audit Cabang Bogor - Audit oleh Bayu");
  assert.match(draft.body_text, /\*\*A\. Kas\*\*[\s\S]*Laporan:\n1\. Selisih\n2\. Bukti/);
  assert.match(draft.body_text, /\*\*Tanggapan PIC Terkait\*\*/);
  assert.equal(draft.body_text.match(/\(Andre\)/g).length, 1);
  assert.match(draft.body_text, /PIC Kas & PIC Stock \(Andre\)/);
  assert.match(draft.body_text, /PIC Auditor \(Radit\)/);
  assert.match(draft.body_text, /Bukti\.pdf\nhttps:\/\/spid\.example\/apps\/laporan-audit\/42#bar-attachment-7/);
  assert.match(draft.body_text, /1\. Dicek\n2\. Selesai/);
  assert.match(draft.body_text, /Terima kasih\.\nRadit/);
});

test("teks laporan dengan karakter HTML tetap tersedia untuk diedit", () => {
  const draft = getAuditEmailDraft({
    sections: [{ sort_order: 1, section: { name: "Kas" }, report: "Selisih < 10%" }],
  });
  assert.match(draft.body_text, /Selisih < 10%/);
});
