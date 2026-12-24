import assert from "node:assert/strict";
import { test } from "node:test";

import * as XLSX from "xlsx";

import { getSpreadsheetPage, readSpreadsheet } from "./barSpreadsheetData.js";

test("menampilkan sel dan nama sheet dari file Excel tanpa mengubah isinya", () => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Item", "Jumlah"], ["Kas", 42]]), "Kas & Stok");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Lain"]]), "Lain");
  const parsed = readSpreadsheet(XLSX.write(workbook, { type: "array", bookType: "xlsx" }));
  assert.deepEqual(parsed.SheetNames, ["Kas & Stok", "Lain"]);
  const page = getSpreadsheetPage(parsed, "Kas & Stok");
  assert.deepEqual(page.columns, ["A", "B"]);
  assert.deepEqual(page.rows.map((row) => row.cells), [["Item", "Jumlah"], ["Kas", "42"]]);
});

test("sheet besar dibaca per halaman tanpa melewatkan sel di luar halaman pertama", () => {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([["Awal"]]);
  sheet["AE101"] = { t: "s", v: "Akhir" };
  sheet["!ref"] = "A1:AE101";
  XLSX.utils.book_append_sheet(workbook, sheet, "Audit");
  const page = getSpreadsheetPage(workbook, "Audit", 100, 30);
  assert.equal(page.rows[0].number, 101);
  assert.deepEqual(page.columns, ["AE"]);
  assert.deepEqual(page.rows[0].cells, ["Akhir"]);
  assert.equal(page.totalRows, 101);
  assert.equal(page.totalColumns, 31);
});

test("file Excel versi lama juga dapat dibaca", () => {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Stok", 12]]), "Lama");
  const parsed = readSpreadsheet(XLSX.write(workbook, { type: "array", bookType: "xls" }));
  assert.deepEqual(getSpreadsheetPage(parsed, "Lama").rows[0].cells, ["Stok", "12"]);
});
