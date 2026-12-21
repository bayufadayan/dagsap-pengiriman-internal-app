import assert from "node:assert/strict";
import test from "node:test";

import { formatAuditPeriod, getAuditStatusClass } from "./auditReportUi.js";

test("periode audit ditampilkan dalam bahasa Indonesia", () => {
  assert.equal(formatAuditPeriod("2026-12-16", "2026-12-17"), "16–17 Desember 2026");
  assert.equal(formatAuditPeriod(null, null), "Periode belum diisi");
  assert.equal(formatAuditPeriod("invalid", null), "Periode belum diisi");
});

test("status audit memiliki tampilan sesuai tahap", () => {
  assert.equal(getAuditStatusClass("DRAFT"), "draft");
  assert.equal(getAuditStatusClass("WAITING_RESPONSE"), "pending");
  assert.equal(getAuditStatusClass("COMPLETED"), "completed");
});
