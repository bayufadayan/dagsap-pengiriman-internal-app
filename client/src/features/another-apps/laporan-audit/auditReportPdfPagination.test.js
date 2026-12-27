import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { renderToBuffer } from "@react-pdf/renderer";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import React from "react";
import { transformWithOxc } from "vite";

async function renderPages(sections) {
  const source = await readFile(new URL("./AuditReportPdfDocument.jsx", import.meta.url), "utf8");
  const transformed = await transformWithOxc(source, "AuditReportPdfDocument.jsx", { jsx: { runtime: "automatic" } });
  const code = transformed.code
    .replaceAll('"@react-pdf/renderer"', JSON.stringify(import.meta.resolve("@react-pdf/renderer")))
    .replaceAll('"react/jsx-runtime"', JSON.stringify(import.meta.resolve("react/jsx-runtime")))
    .replaceAll('"react"', JSON.stringify(import.meta.resolve("react")));
  const { default: AuditReportPdfDocument } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
  const logo = await readFile(new URL("../../../assets/logo-dagsap-memanjang.png", import.meta.url));
  const data = {
    auditor: "Auditor", auditorPosition: "Auditor", auditorLocation: "Jakarta",
    completed: "23 Desember 2026", location: "Bogor", period: "1 - 3 Desember 2026",
    type: "Audit", sections, responses: [], attachments: [],
  };
  const buffer = await renderToBuffer(React.createElement(AuditReportPdfDocument, {
    data, logo: `data:image/png;base64,${logo.toString("base64")}`, signatures: {},
  }));
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer), useSystemFonts: true });
  const pdf = await loadingTask.promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i);
    pages.push((await page.getTextContent()).items.map((item) => item.str));
  }
  await loadingTask.destroy();
  return pages;
}

test("section yang masih muat tidak dipindahkan ke halaman selanjutnya", async () => {
  const sections = Array.from({ length: 5 }, (_, index) => ({
    id: index + 1,
    name: `Section ${index + 1}`,
    report: "1. Contoh laporan audit.\n2. Temuan lapangan.\n3. Pemeriksaan selesai.",
    recommendation: "1. Rekomendasi untuk tindak lanjut.\n2. Rekomendasi lain untuk PIC.",
  }));
  const pages = await renderPages(sections);
  assert.ok(pages[0].includes("3. Section 3"), "section ketiga harus memanfaatkan ruang di halaman pertama");
  const headingIndex = pages[1].indexOf("4. Section 4");
  assert.ok(headingIndex >= 0);
  assert.ok(pages[1].slice(headingIndex).includes("A. Laporan"), "judul section tidak boleh terpisah dari awal laporan");
});

test("section yang panjang tetap berlanjut tanpa kehilangan isi", async () => {
  const report = Array.from({ length: 100 }, (_, index) => `${index + 1}. Temuan audit panjang.`).join("\n");
  const pages = await renderPages([{ id: 1, name: "Panjang", report, recommendation: "Akhir rekomendasi." }]);
  assert.ok(pages.length > 2);
  assert.ok(pages.flat().some((text) => text.includes("100. Temuan audit panjang.")));
  assert.ok(pages.flat().some((text) => text.includes("Akhir rekomendasi.")));
});
