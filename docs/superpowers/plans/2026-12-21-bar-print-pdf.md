# BAR Print and PDF Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menyediakan print dan download laporan BAR A4 portrait sesuai susunan contoh.

**Architecture:** Gunakan `@react-pdf/renderer` yang sudah tersedia di client. Data berasal dari detail BAR dengan pemeriksaan akses yang sama. Satu blob PDF dipakai untuk kedua tindakan, dan lampiran hanya berupa tautan referensi ke aplikasi.

**Tech Stack:** React, React Router, React PDF Renderer, Express, Sequelize, MySQL, node:test.

**Spec:** [Desain Print dan Download PDF BAR](../specs/2026-12-21-bar-print-pdf-design.md)

## Global Constraints

- A4 portrait dengan halaman otomatis sesuai panjang isi.
- Print dan download memakai dokumen yang sama.
- Lampiran asli tetap di SDEE dan hanya dicantumkan sebagai referensi pada halaman akhir.
- Tautan tidak mengandung token SDEE dan akses tetap melalui autentikasi BAR.
- Usulan akses dan snapshot tanda tangan pada desain perlu disetujui sebelum implementasi.

## Review Focus

1. Laporan panjang dan teks multibaris tidak terpotong.
2. Banyak section dengan satu response PIC tidak menggandakan tanggapan.
3. Laporan tanpa lampiran tidak menghasilkan halaman lampiran kosong.
4. PIC dengan akses sebagian tidak memperoleh PDF lengkap.
5. Tautan lampiran dan tanda tangan lama tetap ditangani ketika data tidak tersedia.

---

### Task 1: Data laporan dan izin export

**Files:**
- Modify: `server/src/modules/branch-audit-reports/bar-record/bar-record.repository.js`
- Modify: `server/src/modules/branch-audit-reports/bar-record/bar-record.service.js`
- Test: `server/test/bar-workflow.test.js`

**Interfaces:** Detail record menambahkan `can_export_pdf` dan metadata role section untuk pengelompokan. Pemeriksaan memakai hasil otorisasi yang sudah ada.

- [ ] Tulis tes untuk laporan selesai dengan akses penuh, draft, dan PIC dengan akses sebagian.
- [ ] Jalankan `node --test test/bar-workflow.test.js` dari `server`; pastikan tes baru gagal.
- [ ] Tambahkan include role section dan `can_export_pdf` sesuai keputusan akses.
- [ ] Jalankan tes yang sama dan pastikan lulus.

### Task 2: Snapshot tanda tangan saat final submit

**Files:**
- Create: `server/src/database/migrations/20261221000100-add-bar-auditor-signature-url.cjs`
- Modify: `server/src/database/models/bar-record.js`, `server/src/modules/branch-audit-reports/bar-record/bar-record.service.js`
- Modify: `server/src/modules/admin/support/support.repository.js`
- Test: `server/test/bar-workflow.test.js`, `server/test/bar-admin.test.js`

**Interfaces:** `completeRecord(userId, id)` menyalin `signature_url` auditor jika tersedia dalam transaksi final submit. Tidak menambahkan syarat wajib tanda tangan.

- [ ] Tulis tes snapshot tersedia, tidak tersedia, dan auditor bukan pemilik.
- [ ] Jalankan tes workflow dan pastikan tes baru gagal.
- [ ] Tambahkan migration nullable, model, dan pembacaan signature dengan repository user yang ada.
- [ ] Lindungi file tanda tangan yang sudah dipakai snapshot BAR dari penghapusan melalui Admin Support.
- [ ] Jalankan tes workflow; migration tetap dijalankan pengguna.

### Task 3: Susunan dokumen PDF

**Files:**
- Create: `client/src/features/another-apps/laporan-audit/auditReportPdfData.js`
- Create: `client/src/features/another-apps/laporan-audit/auditReportPdfData.test.js`
- Create: `client/src/features/another-apps/laporan-audit/AuditReportPdfDocument.jsx`

**Interfaces:** `getAuditReportPdfData(record, origin)` menghasilkan identitas, section berurutan, tanggapan per response, review, dan daftar tautan lampiran. `AuditReportPdfDocument` menerima hasil tersebut.

- [ ] Tulis tes pengelompokan response, urutan section, lampiran kosong, dan URL anchor.
- [ ] Jalankan `node --test src/features/another-apps/laporan-audit/auditReportPdfData.test.js` dari `client`; harapkan gagal.
- [ ] Implementasikan pemetaan data dan dokumen A4 portrait memakai renderer yang tersedia. Sertakan header, footer nomor halaman, identitas, laporan, rekomendasi, tanggapan, review, penutup, dan daftar lampiran pada halaman baru jika ada.
- [ ] Jalankan tes data. Pastikan teks panjang dapat berpindah halaman dan gambar tanda tangan tidak menggeser isi.

### Task 4: Print, download, dan tautan lampiran

**Files:**
- Create: `client/src/features/another-apps/laporan-audit/auditReportPdf.js`
- Modify: `client/src/features/another-apps/laporan-audit/AuditReportDetailPage.jsx`, `client/src/app/guards.jsx`

**Interfaces:** `createAuditReportPdfBlob(record)`, `downloadAuditReportPdf(record)`, dan `printAuditReportPdf(record)` memakai dokumen yang sama. Anchor detail memakai `bar-attachment-{id}`.

- [ ] Muat renderer secara lazy, buat blob, dan gunakan pola print/download shipment dengan pembersihan object URL.
- [ ] Tambahkan tombol sesuai `can_export_pdf`, indikator proses, pesan gagal, dan scroll ke anchor setelah detail dimuat.
- [ ] Pertahankan tujuan tautan BAR saat login melalui state route. Terima hanya path detail BAR dan anchor lampiran yang valid; tujuan lain kembali ke dashboard.
- [ ] Jalankan `npm run build` dari `client` dan lint file yang berubah.
- [ ] Periksa hasil cetak dan PDF dengan data panjang, tanpa lampiran, banyak lampiran, tanpa tanda tangan, serta tautan setelah login. Render PDF contoh dengan Poppler untuk memeriksa halaman.

### Task 5: Verifikasi

- [ ] Jalankan tes BAR backend dan tes pemetaan PDF client.
- [ ] Pastikan PDF dan print berisi data yang sama, tautan tidak memuat token, dan pengguna tanpa akses tidak mendapat laporan lengkap.
- [ ] Catat hasil build, batasan pengujian browser, serta migration yang perlu dijalankan sebelum penggunaan.
