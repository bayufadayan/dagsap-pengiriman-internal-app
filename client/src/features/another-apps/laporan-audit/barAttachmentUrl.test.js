import assert from "node:assert/strict";
import { test } from "node:test";

import { getAuditAttachmentReturnPath, readAttachmentPreview, updateAttachmentPreview } from "./barAttachmentUrl.js";

test("URL menyimpan lampiran, mode penuh dan sheet termasuk karakter khusus", () => {
  const search = updateAttachmentPreview("?tab=riwayat", { lampiran: "7", tampilan: "penuh", sheet: "Kas & Stok" });
  assert.deepEqual(readAttachmentPreview(search), { id: "7", full: true, sheet: "Kas & Stok" });
  assert.equal(updateAttachmentPreview(search, { lampiran: null, tampilan: null, sheet: null }), "?tab=riwayat");
  assert.equal(readAttachmentPreview("?lampiran=0"), null);
});

test("login mempertahankan tautan lama dan URL preview yang aman", () => {
  const legacy = "/apps/laporan-audit/42#bar-attachment-7";
  const preview = "/apps/laporan-audit/42?lampiran=7&tampilan=penuh&sheet=Kas+%26+Stok#bar-attachment-7";
  const previewWithoutHash = "/apps/laporan-audit/42?lampiran=7&tampilan=penuh&sheet=Sheet+2";
  assert.equal(getAuditAttachmentReturnPath(legacy), legacy);
  assert.equal(getAuditAttachmentReturnPath(preview), preview);
  assert.equal(getAuditAttachmentReturnPath(previewWithoutHash), previewWithoutHash);
  for (const bad of ["//example.com/apps/laporan-audit/42?lampiran=7", "/\\example.com", "/apps/laporan-audit/42?lampiran=0", "/apps/laporan-audit/42?lampiran=7&next=https://example.com", "/apps/laporan-audit/42?lampiran=7&lampiran=8", "/apps/laporan-audit/42?lampiran=7#other"]) {
    assert.equal(getAuditAttachmentReturnPath(bad), null);
  }
});
