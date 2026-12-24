import assert from "node:assert/strict";
import { test } from "node:test";

import { formatAttachmentSize, getAttachmentKind } from "./barAttachmentType.js";

test("jenis lampiran dikenali tanpa bergantung huruf besar atau kecil", () => {
  assert.equal(getAttachmentKind("foto.JPEG"), "image");
  assert.equal(getAttachmentKind("laporan.PDF"), "pdf");
  assert.equal(getAttachmentKind("dokumen.docx"), "word");
  assert.equal(getAttachmentKind("dokumen.doc"), "legacy-word");
  assert.equal(getAttachmentKind("stok.XLS"), "excel");
  assert.equal(getAttachmentKind("stok.xlsx"), "excel");
  assert.equal(getAttachmentKind("file.bin"), "other");
  assert.equal(formatAttachmentSize(1024), "1.0 KB");
  assert.equal(formatAttachmentSize("1048576"), "1.0 MB");
  assert.equal(formatAttachmentSize(null), "");
});
