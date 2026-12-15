import assert from "node:assert/strict";
import test from "node:test";

import { createBaRecordPayload, getBaRecordFormError } from "./baRecordForm.js";

test("record payload keeps ba_number separate and converts numeric fields", () => {
  assert.deepEqual(
    createBaRecordPayload(
      "12",
      " BA/2026/001 ",
      [
        { key: "customer_name", type: "string" },
        { key: "total", type: "number" },
        { key: "notes", type: "textarea" },
      ],
      { customer_name: "PT Contoh", total: "1250.5", notes: "", ba_number: "ignored" },
    ),
    {
      ba_type_id: "12",
      ba_number: "BA/2026/001",
      field_values: { customer_name: "PT Contoh", total: 1250.5, notes: "" },
    },
  );
});

test("required, numeric, and date fields are validated", () => {
  const fields = [
    { key: "name", label: "Nama", type: "string", required: true },
    { key: "amount", label: "Jumlah", type: "number", required: false },
    { key: "date", label: "Tanggal", type: "date", required: false },
  ];

  assert.equal(getBaRecordFormError("", fields, {}), "Nomor BA wajib diisi.");
  assert.equal(getBaRecordFormError("BA-001", fields, {}), "Nama wajib diisi.");
  assert.equal(
    getBaRecordFormError("BA-001", fields, { name: "Ada", amount: "abc" }),
    "Jumlah harus berupa angka.",
  );
  assert.equal(
    getBaRecordFormError("BA-001", fields, { name: "Ada", date: "2026-02-30" }),
    "Tanggal harus berupa tanggal yang valid.",
  );
  assert.equal(
    getBaRecordFormError("BA-001", fields, { name: "Ada", amount: "0", date: "2026-02-28" }),
    "",
  );
});
