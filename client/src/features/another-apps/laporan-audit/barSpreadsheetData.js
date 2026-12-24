import * as XLSX from "xlsx";

import { PREVIEW_COLUMNS, PREVIEW_ROWS } from "./barSpreadsheetLimits.js";

export function readSpreadsheet(buffer) {
  return XLSX.read(buffer, { type: "array", cellDates: true });
}

export function getSpreadsheetPage(workbook, sheetName, rowOffset = 0, columnOffset = 0) {
  const sheet = Object.hasOwn(workbook.Sheets, sheetName) ? workbook.Sheets[sheetName] : null;
  if (!sheet) throw new Error("Sheet tidak ditemukan.");
  if (!sheet["!ref"]) return { sheet: sheetName, columns: [], rows: [], rowOffset: 0, columnOffset: 0, totalRows: 0, totalColumns: 0 };
  const range = XLSX.utils.decode_range(sheet["!ref"]);
  const totalRows = range.e.r - range.s.r + 1;
  const totalColumns = range.e.c - range.s.c + 1;
  const safeRow = Math.max(0, Math.min(Math.floor(rowOffset / PREVIEW_ROWS) * PREVIEW_ROWS, Math.floor((totalRows - 1) / PREVIEW_ROWS) * PREVIEW_ROWS));
  const safeColumn = Math.max(0, Math.min(Math.floor(columnOffset / PREVIEW_COLUMNS) * PREVIEW_COLUMNS, Math.floor((totalColumns - 1) / PREVIEW_COLUMNS) * PREVIEW_COLUMNS));
  const endRow = Math.min(totalRows, safeRow + PREVIEW_ROWS);
  const endColumn = Math.min(totalColumns, safeColumn + PREVIEW_COLUMNS);
  const columns = Array.from({ length: endColumn - safeColumn }, (_, index) => XLSX.utils.encode_col(range.s.c + safeColumn + index));
  const rows = Array.from({ length: endRow - safeRow }, (_, index) => {
    const row = range.s.r + safeRow + index;
    return {
      number: row + 1,
      cells: columns.map((_, column) => {
        const cell = sheet[XLSX.utils.encode_cell({ r: row, c: range.s.c + safeColumn + column })];
        if (!cell || cell.v === undefined || cell.v === null) return "";
        return XLSX.utils.format_cell(cell);
      }),
    };
  });
  return { sheet: sheetName, columns, rows, rowOffset: safeRow, columnOffset: safeColumn, totalRows, totalColumns };
}
