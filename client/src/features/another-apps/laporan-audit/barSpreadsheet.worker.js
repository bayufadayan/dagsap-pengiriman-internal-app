import { getSpreadsheetPage, readSpreadsheet } from "./barSpreadsheetData";

let workbook;
self.onmessage = ({ data }) => {
  try {
    if (data.type === "open") {
      workbook = readSpreadsheet(data.buffer);
      self.postMessage({ type: "ready", sheets: workbook.SheetNames });
    } else if (data.type === "page" && workbook) {
      self.postMessage({ type: "page", data: getSpreadsheetPage(workbook, data.sheet, data.rowOffset, data.columnOffset) });
    }
  } catch {
    self.postMessage({ type: "error", message: "File Excel gagal ditampilkan. Silakan unduh untuk membukanya." });
  }
};
