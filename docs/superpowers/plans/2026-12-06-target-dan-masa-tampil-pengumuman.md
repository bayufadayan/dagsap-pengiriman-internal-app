# Target dan Masa Tampil Pengumuman Implementation Plan

> Untuk pengerja: gunakan skill `executing-plans` jika dikerjakan oleh agent. Checklist ini juga bisa dikerjakan manual.

**Goal:** Batasi penerima berdasarkan lokasi dan sediakan waktu akhir serta penghentian modal pengumuman.

**Architecture:** Backend memilih pengumuman terbaru berdasarkan role, lokasi, dan waktu publikasi; hanya setelah memilihnya backend mengecek status modal. Frontend tetap menyimpan status dibaca, dan `/updates` tidak terpengaruh waktu akhir modal.

**Tech Stack:** Express, Sequelize/MySQL, React, React Bootstrap, Node.js test runner.

**Spec:** `docs/superpowers/specs/2026-12-06-target-dan-masa-tampil-pengumuman-design.md`.

## Batasan

- Ikuti `client/AGENTS.md` dan `server/AGENTS.md` serta pedoman yang dirujuknya; gunakan komponen dan dependensi yang ada.
- Lokasi null tidak menerima pengumuman, termasuk semua lokasi; pengumuman lama tanpa target lokasi berlaku untuk semua lokasi selain null.
- Tidak ada antrean, fallback ke pengumuman lebih lama, atau pengecekan berkala.
- Jam input menggunakan WIB; waktu akhir harus lebih besar dari waktu publikasi.
- Pengumuman tetap ada di daftar dan detail sesuai role dan lokasi walaupun modal berhenti atau berakhir.

## Fokus pemeriksaan

- Lokasi berganti setelah login: gunakan lokasi dari database, bukan klaim token lama.
- Lokasi null dan data lama: masing-masing ditolak dan dianggap semua lokasi.
- B terbaru sudah berakhir/dihentikan: A yang masih aktif tidak boleh muncul.
- Waktu akhir sama dengan atau sebelum waktu mulai: validasi menolak, termasuk saat publikasi dijadwalkan ulang.
- Pengumuman telah berhenti: daftar/detail masih bisa diakses penerima yang cocok.

### Tugas 1: Data, target, dan API publik

**File:** `server/src/database/models/update.js`, migrasi baru di `server/src/database/migrations/`, `server/src/shared/middlewares/auth.middleware.js`, `server/src/modules/update/update.repository.js`, `server/src/modules/update/update.service.js`, `server/test/updates.test.js`.

**Antarmuka:** tambahkan `target_location_ids` (JSON nullable: null berarti semua), `modal_expires_at` (tanggal nullable), dan `modal_stopped_at` (tanggal nullable) pada update. Tambahkan `default_location_id` dari user hasil database ke `req.user`. Repository public menerima `roles`, `locationId`, dan waktu; endpoint yang ada tetap memakai bentuk respons yang sama.

- [ ] Tambahkan kasus uji role + dua lokasi, lokasi lain, lokasi null, serta pengumuman lama tanpa target lokasi. Uji daftar dan detail agar user yang tidak berhak tidak mendapat data.
- [ ] Tambahkan kasus A lebih lama dan B terbaru: B kedaluwarsa atau dihentikan menghasilkan respons latest `null`, bukan A; B aktif menghasilkan B. Pastikan B tetap ada dalam daftar dan detail.
- [ ] Jalankan `node --test test/updates.test.js` dari `server`; pastikan kasus baru gagal sebelum perubahan.
- [ ] Tambahkan migrasi dan field model dengan nilai default null agar data lama aman. Terapkan filter role dan lokasi pada daftar, detail, dan pemilihan latest; lokasi null tidak memperoleh hasil.
- [ ] Di service latest, pilih terbaru **sebelum** memeriksa `modal_stopped_at` dan `modal_expires_at`; nilai waktu akhir sama dengan waktu sekarang sudah berakhir. Pertahankan filter daftar/detail bebas dari status modal.
- [ ] Jalankan `node --test test/updates.test.js` dari `server`; semua kasus lulus. Jalankan migrasi hanya pada database pengembangan yang sesuai.

### Tugas 2: Pengaturan dan penghentian oleh admin

**File:** `server/src/modules/admin/update/update.validation.js`, `server/src/modules/admin/update/update.service.js`, `server/src/modules/admin/update/update.route.js`, `server/src/modules/admin/update/update.controller.js`, `server/src/modules/update/update.helper.js`, `server/test/updates.test.js`, `server/docs/updates-api.md`.

**Antarmuka:** create/patch admin menerima `target_location_ids: string[] | null` dan `modal_expires_at: string | null`; respons admin mengembalikan kedua field dan `modal_stopped_at`. Sediakan `POST /admin/updates/:id/stop-modal` yang mencatat waktu berhenti dan audit. `null` lokasi berarti semua; array harus berisi ID valid yang unik dan tidak kosong.

- [ ] Uji create/patch dengan beberapa lokasi, nilai null, array kosong, ID ganda/tidak valid, serta waktu akhir sama dengan atau sebelum waktu publikasi. Uji perubahan jadwal dan publish langsung agar tidak dapat menghasilkan waktu akhir tidak valid.
- [ ] Uji stop-modal oleh admin: status waktu tersimpan, audit tercatat, pemanggilan ulang aman, dan akses tanpa hak admin ditolak.
- [ ] Jalankan `node --test test/updates.test.js` dari `server`; pastikan kasus baru gagal sebelum implementasi.
- [ ] Tambahkan validasi dan penyimpanan field, validasi lokasi terhadap data lokasi, serta perbandingan waktu terhadap nilai final saat create, patch, dan publish. Ikuti pembatasan perubahan target yang telah terbit seperti target role saat ini.
- [ ] Tambahkan aksi stop-modal pada router/controller/service admin dengan transaksi dan audit seperti aksi publikasi yang ada. Tambahkan field ke mapping admin dan snapshot audit, lalu dokumentasikan kontraknya.
- [ ] Jalankan `node --test test/updates.test.js` dari `server`; semua kasus lulus.

### Tugas 3: Form admin dan verifikasi alur

**File:** `client/src/features/updates/components/AdminUpdateForm.jsx`, `AdminUpdateActions.jsx`, `client/src/features/updates/api/updatesApi.js`, `client/src/features/updates/helper/updatesHelper.js`, dan CSS terkait bila diperlukan.

**Antarmuka:** gunakan `getLocations()` dari `client/src/features/locations/api/locationApi.js`; simpan pilihan semua lokasi sebagai `null`, dan pilihan khusus sebagai array ID. Gunakan API `POST /admin/updates/:id/stop-modal` dari tugas 2.

- [ ] Tambahkan checklist semua lokasi atau beberapa lokasi, tampilkan nilai yang sudah tersimpan saat edit, dan kunci target ketika sudah terbit seperti target role. Tampilkan pesan jika daftar lokasi gagal dimuat; jangan diam-diam menyimpan target yang salah.
- [ ] Tambahkan input waktu akhir opsional dalam WIB dan validasi waktu akhir terhadap waktu publikasi. Kirim field melalui create/patch sesuai kontrak tugas 2.
- [ ] Tambahkan tombol **Berhenti tampilkan** pada aksi pengumuman yang relevan; setelah berhasil, perbarui tampilan agar status berhenti terlihat. Jangan menarik atau menghapus pengumuman.
- [ ] Jalankan `npm run lint` dan `npm run build` dari `client`; keduanya selesai tanpa error.
- [ ] Uji manual: dua lokasi tercentang dan satu lokasi lain, lokasi null, waktu akhir kosong dan terisi, penghentian admin, daftar/detail setelah berhenti, dan kasus A/B tanpa fallback. Uji dalam browser yang sama untuk status dibaca dan browser lain untuk penyimpanan terpisah.

Catatan: status dibaca saat ini memakai versi yang sama atau lebih baru, disimpan per user di browser. Pertahankan perilaku ini; tidak mengubahnya menjadi status baca per pengumuman.
