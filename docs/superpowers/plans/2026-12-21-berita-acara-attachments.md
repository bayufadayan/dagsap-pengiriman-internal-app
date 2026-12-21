# Lampiran Berita Acara Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Creator dapat mengajukan gambar dan PDF sebagai lampiran yang tampil setelah dokumen BA di preview, detail, dan PDF cetak.

**Architecture:** Browser mengompres gambar dan merender PDF menjadi gambar per halaman. Saat Ajukan, endpoint BA menerima data dan halaman gambar, mengunggahnya ke SDEE, lalu menyimpan metadata di Image Management yang terhubung ke record BA. Detail dan cetak menggunakan urutan halaman yang sama.

**Tech Stack:** React, Vite, browser-image-compression, pdfjs-dist, Express, Multer, Sequelize, SDEE, node:test.

**Spec:** `docs/superpowers/specs/2026-12-21-berita-acara-attachments-design.md`

## Global Constraints

- Gambar sumber JPG/JPEG, PNG, WEBP dan PDF diterima di UI. PDF asli tidak disimpan.
- Maksimal 5 MiB per gambar hasil, 50 MiB total, dan 100 halaman per pengajuan.
- Upload hanya saat Ajukan. Gambar dipaskan ke A4 tanpa crop dan mengikuti urutan daftar.
- Gunakan Image Management dan SDEE yang ada tanpa tabel atau migration baru.
- Hak akses detail BA tetap berlaku. Upload umum tidak boleh membuat atau menghapus lampiran BA yang sudah terhubung.
- Pertahankan kontrak JSON untuk pengajuan tanpa lampiran dan alur approval yang ada.
- Ikuti gaya kode proyek, gunakan Ponytail, dan jangan ubah fitur di luar BA.

## Review Focus

- PDF rusak atau terproteksi gagal diproses dengan pesan yang jelas dan form tetap terisi.
- File dengan MIME palsu, halaman berlebih, atau total melebihi batas ditolak sebelum upload SDEE.
- Upload sebagian atau kegagalan database memicu pembersihan file SDEE yang sudah terunggah.
- Lampiran berurutan tetap utuh pada preview dan cetak portrait maupun landscape.
- Pengguna tanpa akses detail tidak memperoleh URL lampiran dan upload umum tidak dapat menghapus lampiran terhubung.

---

### Task 1: Validasi dan penyimpanan halaman di SDEE

**Files:**
- Create: `server/src/modules/berita-acara/ba-record/ba-record-attachments.service.js`
- Modify: `server/src/modules/upload/upload.constant.js`, `server/src/modules/upload/upload.service.js`
- Test: `server/test/ba-record-attachments.test.js`

**Interfaces:**
- Produces: `validateBaAttachmentPages(files): void`, `uploadBaAttachmentPages(files): Promise<pageMetadata[]>`, `deleteBaAttachmentPages(pages): Promise<void>`.
- Metadata berisi `image_url`, `file_name`, `external_full_path`, `mime_type`, dan `file_size` dari SDEE, dalam urutan input.

- [ ] **Step 1: Write failing tests** untuk signature JPG/PNG/WEBP, MIME palsu, 5 MiB + 1 byte, total 50 MiB + 1 byte, dan 101 halaman. Tambahkan tes kegagalan upload sebagian serta penghapusan lampiran lewat upload umum.

```js
assert.doesNotThrow(() => validateBaAttachmentPages([validPng]));
assert.throws(() => validateBaAttachmentPages([fakePng]), /gambar/i);
assert.throws(() => validateBaAttachmentPages(tooManyPages), /100/);
assert.equal(deleteRequests.length, successfullyUploadedPages.length);
```

- [ ] **Step 2: Run** dari `server` dengan `node --test test/ba-record-attachments.test.js`. Harapkan gagal karena fungsi belum tersedia.
- [ ] **Step 3: Implement** validasi signature byte sesuai MIME, ukuran, dan jumlah. Ekspor `uploadImageToSdee` yang ada dengan timeout dan pemeriksaan konfigurasi SDEE. Tambahkan `BA_ATTACHMENT` ke source type, keluarkan dari allowlist upload umum, dan tolak penghapusan lewat endpoint umum.
- [ ] **Step 4: Implement** upload per batch maksimal empat dengan hasil tetap berurutan. Tunggu semua hasil batch, bersihkan semua file sukses jika ada kegagalan, dan catat kegagalan cleanup tanpa mencetak token. Gunakan `deleteImageFromSdee` yang ada.
- [ ] **Step 5: Run** tes di Step 2 sampai lulus, termasuk tes upload umum yang sudah ada dengan `node --test test/manual-upload.test.js`.
- [ ] **Step 6: Commit** file Task 1 dengan `feat(berita-acara): store validated attachment pages`.

### Task 2: Pengajuan multipart dan pembacaan lampiran

**Files:**
- Create: `server/src/modules/berita-acara/ba-record/ba-record.upload.middleware.js`
- Modify: `server/src/modules/berita-acara/ba-record/ba-record.route.js`, `ba-record.controller.js`, `ba-record.service.js`
- Modify: `server/src/modules/image-management/image-management.repository.js`
- Test: `server/test/ba-record-attachments.test.js`, `server/test/ba-business-flow.test.js`, `server/test/ba-record-read.test.js`

**Interfaces:**
- Consumes: fungsi Task 1 dan `bulkCreateImages`.
- Produces: `POST /api/berita-acara/records` menerima JSON lama atau multipart dengan `record` JSON dan file `attachments` berulang. Detail mengembalikan `attachments: [{ id, image_url, file_name }]`.

- [ ] **Step 1: Write failing tests** untuk JSON lama, multipart valid, JSON rusak, field file asing, batas upload, dan pengguna tanpa role Creator. Uji metadata terhubung dalam transaksi serta detail hanya setelah otorisasi.

```js
assert.equal(response.status, 201);
assert.equal(savedImages[0].source_type, 'ba_attachment');
assert.equal(savedImages[0].source_row_id, String(record.id));
assert.deepEqual(detail.attachments.map((page) => page.id), ['11', '12']);
```

- [ ] **Step 2: Run** `node --test test/ba-record-attachments.test.js test/ba-business-flow.test.js test/ba-record-read.test.js` dari `server`. Harapkan kasus baru gagal.
- [ ] **Step 3: Implement** middleware multipart setelah `authenticate` dan pemeriksaan role Creator. Terima satu field `record` dan maksimal 100 file `attachments`, parse JSON menjadi `req.body`, lalu pakai `validateBody` yang ada. Gunakan storage Multer yang menghitung byte tiap chunk agar request berhenti di 50 MiB, dengan batas 5 MiB per file dan 1 MiB untuk field JSON. Tangani stream error dan lepaskan buffer saat gagal. JSON biasa diteruskan tanpa perubahan.
- [ ] **Step 4: Implement** `createBaRecord(userId, data, files = [])`. Periksa role Creator sebelum upload, validasi halaman, upload sekali, lalu buat record, approval, dan baris Image Management dengan `source_row_id` record dalam transaksi yang sama. Pakai ulang metadata pada retry konflik nomor BA. Bersihkan SDEE jika transaksi akhirnya gagal.
- [ ] **Step 5: Implement** query gambar aktif berdasarkan source type dan record ID dengan urutan ID naik. Panggil hanya setelah pemeriksaan akses detail berhasil. Kembalikan array kosong untuk BA lama.
- [ ] **Step 6: Run** tes Step 2 sampai lulus. Pastikan tes transaksi gagal memeriksa cleanup dan tidak ada metadata tersimpan di luar transaksi.
- [ ] **Step 7: Commit** file Task 2 dengan `feat(berita-acara): accept attachments on submission`.

### Task 3: Persiapan gambar dan PDF di browser

**Files:**
- Modify: `client/package.json`, `client/package-lock.json`
- Create: `client/src/features/another-apps/berita-acara/baAttachments.js`, `baAttachments.test.js`

**Interfaces:**
- Produces: `getBaAttachmentFileError(file): string`, `getBaAttachmentLimitError(pages): string`, `prepareBaAttachment(file, existingPages): Promise<File[]>`.
- Setiap PDF menghasilkan file JPEG bernama dengan nomor halaman. `existingPages` mencakup halaman dari pilihan sebelumnya.

- [ ] **Step 1: Write failing tests** untuk tipe file, batas byte/halaman tepat dan berlebih, serta nama halaman PDF.

```js
assert.equal(getBaAttachmentLimitError([{ size: 5 * 1024 * 1024 }]), "");
assert.match(getBaAttachmentLimitError(Array(101).fill({ size: 1 })), /100/);
assert.match(getBaAttachmentFileError({ type: "text/plain" }), /gambar|PDF/i);
```

- [ ] **Step 2: Run** `node --test src/features/another-apps/berita-acara/baAttachments.test.js` dari `client`. Harapkan gagal karena modul belum ada.
- [ ] **Step 3: Implement** kompresi gambar dengan dependency yang ada. Jalankan `npm install pdfjs-dist` di `client`, gunakan worker yang dibundel Vite, render PDF per halaman ke canvas berlatar putih dengan target sekitar 300 DPI, lalu kompres. Pertahankan rasio, batasi sisi panjang sekitar 3508 piksel, dan periksa ukuran hasil sebenarnya. Gunakan kualitas JPEG awal 0,92 agar teks tetap jelas. Arahkan `libURL` kompresi ke bundle lokal agar worker tidak bergantung pada CDN. Muat modul browser dan URL worker saat proses dimulai agar tes fungsi murni dapat berjalan di Node.
- [ ] **Step 4: Implement** penghentian saat batas total/halaman terlampaui, pesan PDF rusak, serta pelepasan canvas dan loading task dalam `finally`. Proses satu halaman pada satu waktu.
- [ ] **Step 5: Run** tes Step 2 dan `npm run build` dari `client`. Periksa worker PDF.js ikut terbangun.
- [ ] **Step 6: Commit** file Task 3 dengan `feat(berita-acara): prepare attachment pages in browser`.

### Task 4: Pilih lampiran dan preview saat create

**Files:**
- Create: `client/src/features/another-apps/berita-acara/BaAttachmentsInput.jsx`, `BaAttachmentPage.jsx`, `BaAttachmentPage.css`
- Modify: `client/src/features/another-apps/berita-acara/CreateBeritaAcaraPage.jsx`, `CreateBeritaAcaraPage.css`, `beritaAcaraApi.js`
- Test: `client/src/features/another-apps/berita-acara/baAttachments.test.js`

**Interfaces:**
- Consumes: fungsi Task 3.
- Produces: `BaAttachmentsInput` menerima `attachments`, `onChange`, `onProcessingChange`, `disabled`. Item berisi `id`, `name`, `pages: File[]`.
- `BaAttachmentPage` menerima `file` lokal atau `url` remote dan `index`. `createBeritaAcaraRecord(payload, pages = [])` memakai multipart saat ada halaman.

- [ ] **Step 1: Write failing test** untuk penyusunan multipart dengan `record` JSON dan urutan `attachments`, serta JSON lama tanpa lampiran. Ekspor `createBaRecordRequestBody(payload, pages)` dari `baAttachments.js` agar bisa diuji dengan FormData.
- [ ] **Step 2: Run** tes Task 3 untuk memastikan kasus baru gagal.
- [ ] **Step 3: Implement** input multi-file, status pemrosesan, nama dan jumlah halaman, serta tombol hapus. Tolak seluruh pilihan baru jika ada file gagal. Nonaktifkan Ajukan selama proses dan pertahankan pilihan bila submit gagal.
- [ ] **Step 4: Implement** preview halaman lokal setelah Word, atau setelah ringkasan field untuk type tanpa template. Buat dan lepaskan object URL di lifecycle `BaAttachmentPage`. Gunakan halaman A4 responsif dengan `object-fit: contain`, label alt yang jelas, dan kontrol yang dapat dipakai dengan keyboard.
- [ ] **Step 5: Implement** pengiriman `record` dan setiap file hasil kompresi saat Ajukan. Untuk tanpa lampiran tetap kirim JSON. Jangan set header multipart boundary secara manual.
- [ ] **Step 6: Run** tes Step 2, `npm run lint`, dan `npm run build` dari `client`. Catat kegagalan lint yang sudah ada di luar file terkait.
- [ ] **Step 7: Commit** file Task 4 dengan `feat(berita-acara): add attachment picker and preview`.

### Task 5: Detail, cetak PDF, dan verifikasi menyeluruh

**Files:**
- Modify: `client/src/features/another-apps/berita-acara/BaRecordDetailPage.jsx`, `BaRecordDetailPage.css`, `BaAttachmentPage.css`
- Create: Bruno `berita-acara/record/create-record-with-attachments.yml` bila akses tulis eksternal tersedia. Pertahankan contoh JSON yang ada.
- Test: `server/test/ba-record-attachments.test.js`, `server/test/ba-record-read.test.js`

**Interfaces:**
- Consumes: `record.attachments` dari Task 2 dan `BaAttachmentPage` dari Task 4.
- Produces: preview detail dan cetak menggunakan halaman lampiran dalam urutan yang sama.

- [ ] **Step 1: Write regression tests** untuk detail tanpa lampiran, akses ditolak, dan urutan lampiran. Pastikan metadata gambar tidak dikembalikan sebelum pemeriksaan akses.
- [ ] **Step 2: Run** `node --test test/ba-record-attachments.test.js test/ba-record-read.test.js` dari `server` dan pastikan kasus baru gagal sebelum implementasi.
- [ ] **Step 3: Implement** halaman lampiran setelah Word atau fallback isi BA. Ubah area cetak agar mencakup dokumen dan semua lampiran. Gunakan `break-before: page` untuk setiap lampiran. Buka jendela cetak langsung dari klik pengguna, tunggu semua gambar termuat sebelum `print()`, dan tampilkan kesalahan jika gambar gagal dimuat.
- [ ] **Step 4: Create** contoh Bruno multipart memakai field `record` dan `attachments`, dengan gambar contoh dari `client/public/icons/production/favicon.png`. Lokasi koleksi berada di luar workspace sehingga akses tulis perlu persetujuan saat eksekusi. Pertahankan contoh JSON lama.
- [ ] **Step 5: Run** seluruh tes BA terkait dengan `node --test test/ba-record-attachments.test.js test/ba-business-flow.test.js test/ba-record-read.test.js test/ba-available-type.test.js` dari `server`, lalu `npm run build` dari `client`.
- [ ] **Step 6: Verify** di browser dengan satu gambar portrait, satu landscape, dan PDF dua halaman. Periksa urutan, keterbacaan, hapus sebelum submit, detail creator/verifikator, serta Simpan sebagai PDF. Uji kegagalan SDEE dengan mock bila layanan tidak tersedia.
- [ ] **Step 7: Commit** file Task 5 dengan `feat(berita-acara): include attachments in detail and PDF`.

## Referensi teknis

- [Contoh rendering PDF.js](https://mozilla.github.io/pdf.js/examples/)
- [Browser Image Compression](https://github.com/Donaldcwl/browser-image-compression)
