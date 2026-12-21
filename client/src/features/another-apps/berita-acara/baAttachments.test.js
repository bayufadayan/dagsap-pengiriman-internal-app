import assert from "node:assert/strict";
import test from "node:test";

import {
  createBaRecordRequestBody,
  getBaAttachmentFileError,
  getBaAttachmentLimitError,
} from "./baAttachments.js";

test("batas lampiran memeriksa ukuran dan jumlah halaman", () => {
  const max = 5 * 1024 * 1024;
  assert.equal(getBaAttachmentLimitError([{ size: max }]), "");
  assert.match(getBaAttachmentLimitError([{ size: max + 1 }]), /5 MB/);
  assert.match(getBaAttachmentLimitError(Array(101).fill({ size: 1 })), /100/);
  assert.match(getBaAttachmentLimitError(Array(11).fill({ size: max })), /50 MB/);
  assert.match(getBaAttachmentFileError({ type: "text/plain" }), /gambar|PDF/i);
});

test("request mempertahankan JSON tanpa lampiran dan urutan multipart", () => {
  const record = { ba_type_id: "1", field_values: {} };
  assert.deepEqual(createBaRecordRequestBody(record, []), record);
  const first = new File(["a"], "a.png", { type: "image/png" });
  const second = new File(["b"], "b.png", { type: "image/png" });
  const body = createBaRecordRequestBody(record, [first, second]);
  assert.deepEqual(JSON.parse(body.get("record")), record);
  assert.deepEqual(body.getAll("attachments").map((file) => file.name), ["a.png", "b.png"]);
});
