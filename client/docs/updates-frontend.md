# Updates SPID: implementasi Frontend dan panduan verifikasi

## Hasil dan batas scope

Frontend memakai kontrak `server/docs/updates-api.md` tanpa mengubah Backend, migration, atau format API. Perubahan Backend yang sudah ada di worktree berasal dari task sebelumnya dan tidak diedit pada task FE ini.

Fitur yang tersedia:

- Daftar/detail pembaruan untuk semua role terautentikasi.
- Manajemen release notes untuk Super Admin: create draft, edit, preview Markdown/announcement, publish sekarang, schedule WIB, cancel, withdraw, dan delete draft.
- Announcement global berbasis latest yang relevan, dengan penanda baca lokal per user dan ID update.
- Tidak ada halaman saran pengembangan, backend read-tracking, polling, WebSocket, cron, atau state-management tambahan.

## Routes dan navigasi

| Route                     | Akses                                                  | Halaman                 |
| ------------------------- | ------------------------------------------------------ | ----------------------- |
| `/updates`                | Seluruh pengguna terautentikasi                        | Daftar pembaruan        |
| `/updates/:id`            | Seluruh pengguna terautentikasi; audience diperiksa BE | Detail pembaruan        |
| `/admin/updates`          | super_admin                                            | AG Grid manajemen       |
| `/admin/updates/new`      | super_admin                                            | Create draft            |
| `/admin/updates/:id`      | super_admin                                            | Detail/manajemen        |
| `/admin/updates/:id/edit` | super_admin                                            | Editor sesuai lifecycle |

Semuanya memakai ProtectedRoute dan MainLayout existing. Menu Pembaruan SPID ditambahkan sekali di `getFinalNavigation`, pada kelompok Akun di dekat Profile, setelah navigasi V1/V2 selesai disusun. Tidak ditambahkan berulang ke konfigurasi tiap role. Menu Manajemen Pembaruan masuk kelompok Data pendukung pada `roleMenus.super_admin`; Dashboard tetap item pertama dan mekanisme pergantian role tidak berubah. Page title ditambahkan untuk keenam routes.

GlobalAnnouncement dipasang satu kali di MainLayout, dengan key ID user. Navigasi di dalam layout tidak mengulang request latest. Logout/unmount lalu sesi baru memeriksa latest kembali. Halaman login tidak memakai layout tersebut. Modal ditunda ketika CreateShipmentModal sedang terbuka, tanpa mengubah provider shipment.

## API wrapper dan fetching

`src/features/updates/api/updatesApi.js` menggunakan Axios client existing, tanpa menggabungkan host atau `/api` secara manual.

| Wrapper              | Request                                   |
| -------------------- | ----------------------------------------- |
| getUpdates           | GET `/updates`                            |
| getLatestUpdate      | GET `/updates/latest`, tanpa query        |
| getUpdate            | GET `/updates/:id`                        |
| getAdminUpdates      | GET `/admin/updates`                      |
| getBaseVersions      | GET `/admin/updates/base-versions`        |
| getAdminUpdate       | GET `/admin/updates/:id`                  |
| createUpdate         | POST `/admin/updates`                     |
| editUpdate           | PATCH `/admin/updates/:id`                |
| publishUpdate        | POST `/admin/updates/:id/publish`         |
| cancelUpdateSchedule | POST `/admin/updates/:id/cancel-schedule` |
| withdrawUpdate       | POST `/admin/updates/:id/withdraw`        |
| deleteUpdate         | DELETE `/admin/updates/:id`               |

Public list hanya mengirim page, limit 10, q. Admin menambahkan status dan, bila ada pada URL, base_version yang valid. Tidak mengirim roles, target_roles, sort_by, sort_order, atau filter status publik. Admin memakai AdminDataGrid langsung, bukan AdminMasterTable. Semua sorting kolom dimatikan karena BE menetapkan urutannya. Versi di kolom pertama juga menjadi link detail agar aksi tetap terjangkau pada tabel sempit.

`useUpdateRequest` menangani GET list/detail dengan AbortController. Key request mencakup user, resource, parameter dan nomor retry. Respons lama tidak dipakai setelah filter/ID berubah; abort mencegah respons yang terlambat menimpa data baru. List menunggu 350 ms sebelum fetch. q dan page tersimpan di useSearchParams; pencarian/status mereset halaman ke 1. Link detail publik membawa lokasi daftar dalam router state agar breadcrumb mengembalikan pencarian/halaman sebelumnya.

GET base-versions memakai AbortController tersendiri di form create. GET latest dijalankan sekali saat komponen sesi tersedia. Timer satu kali mencegah request pertama yang tidak diperlukan dalam setup/cleanup StrictMode; tidak ada interval. Aksi mutasi memiliki busy state dan ref guard agar double-click tidak mengirim request ganda. Detail di-refresh setelah mutasi sukses, bukan seluruh dashboard.

HTTP 401 membersihkan access token dan user melalui mekanisme AuthContext existing sehingga guard kembali ke login. 404 publik menampilkan pesan aman. Error lain menampilkan message BE, termasuk rincian field pada 400. 409 create memperbarui opsi versi utama tanpa menghilangkan state editor. Konflik aksi lifecycle menyediakan muat ulang detail. Kegagalan latest hanya menghasilkan toast, tidak memblokir pekerjaan operasional.

## Halaman baca, Markdown dan localStorage

List publik berupa kartu ringkas dengan versi, tanggal WIB, ringkasan general/role dari API, dan link detail. Label Terbaru hanya pada baris pertama halaman pertama tanpa pencarian. Urutan hasil tetap dari Backend, tidak dihitung dari nomor versi.

Tab detail hanya dibuat dari blok content yang tersedia, dalam urutan Umum, User, PIC, Driver, Courier, Super Admin. Satu blok ditampilkan langsung tanpa tab. Tidak membentuk tab kosong dari user.roles atau target_roles. Endpoint publik tidak digantikan endpoint admin untuk memperoleh konten tambahan.

Renderer bersama UpdateMarkdown memakai react-markdown, remark-gfm, rehype-raw, dan rehype-sanitize. Markdown/GFM dan HTML yang diizinkan schema dirender, termasuk gambar, GIF, checklist nonaktif, serta video/source. Script, iframe, event handler, dan inline style disaring. URL tetap memakai pembatas protokol react-markdown dan sanitizer; src/poster hanya mengizinkan HTTP(S) atau URL relatif. Link eksternal memakai target blank dan rel noopener noreferrer. Gambar/video responsif; tabel dan kode memiliki scroll horizontal lokal.

Editor memakai @uiw/react-md-editor dengan toolbar bawaan, mode Edit/Live/Preview, dan fullscreen. Preview memakai UpdateMarkdown yang sama dengan halaman detail. Tombol video menyisipkan `<video src="URL_VIDEO" autoplay muted loop playsinline></video>` pada seleksi/kursor dan menyeleksi URL untuk diganti. Autoplay mengikuti kebijakan browser. Media memakai URL dari upload manual, tanpa upload langsung dalam editor. Tampilan editor mengikuti tema terang SPID dan toolbar membungkus pada layar kecil.

AnnouncementDialog hanya menampilkan summary, tidak me-render Markdown panjang. Body dapat di-scroll dan footer tetap di luar area scroll. Lihat Detail menutup dialog untuk tampilan saat ini dan membuka detail tanpa menandai baca. Escape/backdrop juga hanya menutup sementara. Saya Sudah Membaca adalah satu-satunya aksi penanda baca; detail menyediakan tombol yang sama, lalu status Sudah dibaca.

Key penyimpanan:

```text
spid:update:read:USER_ID = {"update_id":"UPDATE_ID","version":"2026.10/10"}
```

Satu key per akun menyimpan versi tertinggi yang dikonfirmasi melalui tombol Saya Sudah Membaca. Tahun, bulan, dan nomor rilis dibandingkan sebagai angka; versi yang sama atau lebih rendah dianggap sudah dibaca. Membaca detail versi lama tidak menurunkan penanda. Modal muncul hanya untuk versi lebih tinggi yang dikembalikan endpoint latest; urutan backend tetap berdasarkan waktu tayang. Membuka modal/detail saja tidak menulis penanda. Penanda lama per ID tetap dikenali, tetapi tidak ditulis lagi atau dihapus otomatis.

Helper storage menangkap error akses browser dan memakai fallback Map dalam memory dengan satu record per akun. Jika write tidak dapat disimpan, pengguna diberi toast bahwa status hanya berlaku pada sesi ini. Tidak ada HTTP request penanda baca. Custom event lokal menyinkronkan tombol/detail/modal pada tab yang sama; event storage mendukung tab lain. Jika penyimpanan tidak tersedia, persistensi setelah reload memang tidak dapat dijanjikan. Mekanisme navigation/storage existing di luar fitur ini tidak dirombak.

## Editor dan lifecycle admin

Create selalu mengirim hanya mode, base_version, title, content. Mode new menerima YYYY.MM; mode existing memakai opsi base-versions dan menunjukkan maksimum + 1 sebagai perkiraan. Nomor final selalu dari respons Backend. Tidak mengirim ID, creator, status, versi final, release_number, atau publish_at saat create. Setelah berhasil, navigasi ke detail draft.

Editor menyimpan keenam blok di state terpisah dari audience. Berpindah tab, Edit/Preview, mode versi, dan audience tidak menghapus teks. Semua Role eksklusif dengan role spesifik. Blok kosong di-omit, blok setengah terisi ditolak. Setiap target memerlukan general atau blok role-nya. All cukup general; tanpa general memerlukan lima blok role. Summary maksimal 500, Markdown 20.000 per blok, title 200; ukuran total payload UTF-8 dibatasi 100 KB. Markdown mentah tetap dipertahankan. PATCH selalu membawa content lengkap beserta target_roles dan blok non-target yang masih disimpan admin.

| State efektif | UI dan payload yang diizinkan                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Draft         | Edit judul/content/audience; simpan/hapus rencana waktu lewat PATCH; publish sekarang, schedule, delete dengan konfirmasi |
| Scheduled     | Edit judul/content/audience/jadwal mendatang; cancel schedule; tidak ada delete, withdraw, atau publish langsung          |
| Published     | Koreksi judul/content, audience disabled, tanpa field publish_at; withdraw dengan konfirmasi                              |
| Withdrawn     | Read-only; route edit tidak menampilkan form; tanpa publish/edit/delete/cancel                                            |

Scheduled disajikan melalui publication_state, bukan menganggap status published selalu aktif. Jika jadwal sudah lewat saat render, helper mengenalinya sebagai aktif; keputusan akhir tetap divalidasi BE saat mutasi. Tidak ada polling untuk memperbarui state.

Input datetime-local secara eksplisit bermakna WIB. Contoh `2026-11-01T08:00` menjadi `2026-11-01T08:00:00+07:00`, bukan toISOString pada jam lokal perangkat. Respons UTC dikonversi ke WIB saat mengisi editor dan menampilkan tanggal. Kontrol input memakai presisi menit; jadwal yang tidak berubah tidak dikirim ulang. PATCH waktu non-null wajib mendatang. Draft yang menyimpan rencana waktu tetap draft; scheduled null harus melalui cancel-schedule. Publish sekarang selalu mengirim `{ publish_at: null }`, sehingga tidak memakai rencana masa depan secara tidak sengaja. Schedule mengirim offset +07:00 dan meminta konfirmasi.

## File baru dan diubah

Path relatif terhadap client.

File diubah:

- package.json dan package-lock.json: dua dependency Markdown dan dependency transitifnya; versi package existing tidak berubah.
- src/app/routes.jsx: enam routes.
- src/app/title.jsx: keenam judul halaman.
- src/layouts/MainLayout.jsx: satu instance announcement keyed per user.
- src/utils/navigation/getFinalNavigation.js: menu Pembaruan global.
- src/utils/navigation/navigationMenu.js: menu admin.

File baru pada src/features/updates:

- api/updatesApi.js.
- helper/updatesHelper.js, updateReadStorage.js, updateDialogFocus.js.
- hooks/useUpdateRequest.js.
- pages/UpdatesPage.jsx dan UpdatesPage.css.
- pages/UpdateDetailPage.jsx dan UpdateDetailPage.css.
- pages/AdminUpdatesPage.jsx dan AdminUpdatesPage.css.
- pages/AdminUpdateDetailPage.jsx dan AdminUpdateDetailPage.css.
- pages/AdminUpdateEditorPage.jsx dan AdminUpdateEditorPage.css.
- components/AdminUpdateForm.jsx dan AdminUpdateForm.css.
- components/AdminUpdateActions.jsx dan AdminUpdateActions.css.
- components/AdminUpdateLink.jsx.
- components/GlobalAnnouncement.jsx.
- components/AnnouncementDialog.jsx dan AnnouncementDialog.css.
- components/UpdateContentEditor.jsx dan UpdateContentEditor.css.
- components/UpdateContent.jsx dan UpdateContent.css.
- components/UpdateMarkdown.jsx dan UpdateMarkdown.css.
- components/UpdateMarkdownLink.jsx.
- components/UpdateSummary.jsx dan UpdateSummary.css.
- components/UpdateReadButton.jsx.
- components/UpdatePagination.jsx dan UpdatePagination.css.
- components/UpdateState.jsx dan UpdateState.css.

Setiap file React hanya memiliki satu component. CSS custom dipisah per component/page, bukan satu stylesheet fitur. Component tanpa CSS sendiri hanya memakai Bootstrap atau component anak; tidak membuat file CSS kosong.

Pendukung baru:

- test/updatesHelper.test.mjs.
- test/updatesFixtures.js.
- test/updates-ui.jsx, updates-ui-main.jsx, updates-ui.css, updates-ui.html.
- docs/updates-frontend.md.

## Dependency

- react-markdown 10.1.0: renderer React dengan HTML tersaring memakai rehype-raw dan rehype-sanitize; @uiw/react-md-editor menyediakan toolbar penulisan.
- remark-gfm 4.0.1: tabel dan Markdown GFM.

Tidak menambah editor WYSIWYG atau framework state. npm install memperbarui lockfile; perbandingan versi package existing menunjukkan nol perubahan versi. npm melaporkan 16 vulnerability pada dependency tree keseluruhan (1 low, 2 moderate, 13 high). Tidak menjalankan audit fix atau upgrade dependency lain dalam task ini; temuan tersebut memerlukan audit terpisah, bukan dianggap sudah terselesaikan.

## Verifikasi dan batasan

Perintah dari folder client:

```powershell
node --test test/updatesHelper.test.mjs test/historyHelper.test.mjs
npm run build
npm run lint
```

Hasil test: 24 lolos, terdiri dari 18 updates/helper/security dan 6 regresi history. Termasuk query whitelist, urutan tab, input WIB dan pergantian tanggal UTC, lifecycle boundary, raw Markdown/full content, general vs audience coverage, batas byte, read marker antar-akun/ID, storage diblokir, pesan error, keamanan renderer/GFM, integrasi routes, serta pembungkus fokus Tab/Shift+Tab.

Build produksi Vite/PWA berhasil. Ada warning ukuran chunk utama lebih dari 500 KB; tidak melakukan refactor bundling seluruh aplikasi di luar scope.

Lint file perubahan diperiksa dengan ESLint existing; formatter memakai Prettier yang tersedia di workspace. npm run lint repo penuh tidak bersih: ia ikut memindai profil Chrome lokal `.chrome-dashboard-state-qa/Default/Extensions`, selain error import-order existing di modul admin dan set-state-in-effect existing di PicIncomingWorkflowModal. Tidak mengubah file/config di luar scope untuk menyembunyikan temuan tersebut.

Browser memakai halaman fixture yang mengintersep Axios dengan adapter in-memory, bukan database atau akun nyata. Seluruh record fixture dilabeli sebagai data pengujian. Tidak mengimpor fixture pada aplikasi production; HTML test bukan entry build produksi.

Alur yang diuji di browser:

- Latest belum dibaca membuka modal; Detail menutup tanpa penanda; tombol detail masih tersedia sampai diakui.
- Tombol baca tidak menambah request HTTP; reload menampilkan Sudah dibaca dan tidak membuka kembali modal.
- Akun berbeda mendapat announcement sendiri. Log menunjukkan latest tetap satu request saat berpindah daftar/detail dan selama serangkaian aksi admin.
- Umum/PIC/Driver berasal dari blok publik; panah keyboard mengganti tab. HTML/script tidak muncul sebagai elemen aktif, URL javascript menjadi teks.
- Create new mengalami 409 pada base existing tanpa kehilangan judul/summary/Markdown; memperbaiki base berhasil membuat /1.
- Create existing memakai base-versions, menampilkan perkiraan /15 dan menggunakan /15 dari respons; draft fixture dapat dihapus dan kembali ke list.
- Preview announcement, schedule 08.00 WIB, cancel menjadi draft, publish null, koreksi dengan audience disabled, dan withdraw menjadi read-only.
- Log payload menunjukkan PATCH content utuh dan target tetap; jadwal offset +07:00; publish sekarang null; tidak ada sorting imajiner.
- Focus trap awal diperbaiki setelah pengujian: Tab pada aksi terakhir kini tetap di dalam dialog; Escape menutup tanpa menandai baca.
- Pencarian diikuti detail dan breadcrumb mempertahankan q/page; halaman kedua menampilkan empat record sisa tanpa label Terbaru. Empty/latest null, error/retry dan 404 diuji. Pengguna non-admin diarahkan ke halaman 403.
- Mode V1 dan V2 menampilkan satu menu Pembaruan pada sidebar. ID update baru membuka modal walaupun versi sama dan ID sebelumnya sudah dibaca.

Batasan yang tidak boleh dianggap sudah terverifikasi: JWT/API/database live, jadwal tercapai pada MySQL nyata, koneksi perangkat fisik, keyboard mobile, pembaca layar, dan zoom perangkat 200%. Test Node rendering menguji konfigurasi dependency keamanan/GFM, bukan mounting seluruh component React; browser fixture melengkapi pengujian interaksi. Kegagalan localStorage diuji pada helper, bukan jaminan seluruh modul navigation existing tahan storage diblokir.

## Arah visual dan Antislop

Design read: halaman informasi dan pengelolaan SPID untuk pengguna operasional/Super Admin, mengikuti UI existing; ENERGY 1 / RHYTHM 1 / MOTION 1. Putih, DM Sans/Figtree existing, biru SPID untuk aksi utama; kartu baca vertikal untuk urutan publikasi dan AG Grid untuk keputusan administrasi. Panel, radius dan spacing mengikuti komponen admin existing. BookOpen menandai catatan pembaruan, bukan dekorasi produk baru. Tidak menambahkan logo, ilustrasi, statistik, gradient, glow, atau tema baru. Tema terang yang diminta produk dipertahankan sesuai scope, tanpa menambahkan toggle yang tidak diminta.

Delivery gate terkait implementasi:

- R-02 PASS: copy baru tanpa em dash; contoh fixture ditandai sebagai data pengujian.
- R-03 PASS pada viewport yang diuji: frame 320/390/768/1200 menghasilkan lebar client dan scroll yang sama (318/318, 373/373, 751/751, 1183/1183 px; selisih dari ukuran frame adalah border/scrollbar). Pada dialog panjang frame 320, body scroll 911 px berada dalam area 413 px dan footer berakhir di y=621 dari viewport tinggi 638 px.
- R-17/R-18/R-23/R-36/R-38 PASS: tidak membuat klaim, testimonial, statistik, atau aset seolah data production; data tabel berasal dari API atau fixture berlabel.
- R-24/R-26 PASS: menu menuju route terpasang; seluruh aksi lifecycle mengirim request yang sesuai atau dialog/preview nyata.
- R-25 PASS: checker menghitung teks #17324f/putih 13,08:1, #435a70/putih 7,15:1, link #155f9c/putih 6,67:1, fokus #1d72b8/putih 5,06:1. Batas input #7b8c9e/putih 3,45:1 dipakai untuk non-text, bukan warna teks.
- R-27 PASS: GET memiliki loading/empty/error/retry; form dan mutasi memiliki disabled/busy/error/success yang eksplisit.
- R-32 PASS: tabs React Bootstrap diuji dengan panah; dialog memakai auto/enforce/restore focus React Bootstrap serta trap Tab/Shift+Tab eksplisit yang diuji ulang setelah perbaikan.
- R-33 PASS: perubahan langsung pada source, tanpa script penggantian CSS/source.
- R-28/R-34 PASS untuk scope: tidak menambahkan FAQ atau tema/toggle baru; mempertahankan tema terang SPID yang diminta.
- R-37 PASS: memakai arah desain existing dan design read di atas, bukan membuat branding baru.
- R-35 PASS untuk cakupan alat: produksi dibuild dan alur browser di atas dijalankan. Keterbatasan live/perangkat dicatat, bukan diklaim diuji.
- Purpose/quality gate PASS: desain existing menjadi acuan; badge Terbaru menandai posisi publikasi yang nyata, bukan nomor terbesar. Styling dan komponen operasional unrelated tidak diubah.

## Smoke test FE-BE di staging

1. Pastikan deployment Backend berikut dua migration updates sudah disiapkan dan disetujui secara terpisah. Task FE ini tidak menjalankan migration. VITE_API_BASE_URL tetap menunjuk API environment yang tepat.
2. Login dengan JWT nyata sebagai PIC, Driver, user multi-role dan super_admin. Periksa menu V1/V2 tidak duplikat serta pengguna non-admin ditolak ketika membuka route admin langsung.
3. Admin membuat draft mode new dan existing. Cocokkan version hasil BE, uji konflik base, semua role vs role spesifik, blok general saja, serta content khusus tanpa general.
4. Jadwalkan beberapa menit mendatang dalam WIB. Sebelum waktunya, user tidak dapat membuka list/detail/latest record tersebut. Sesudah waktunya, reload sesi pengguna; update muncul tanpa cron.
5. Uji cancel scheduled, edit jadwal, publish null walaupun draft punya rencana waktu, koreksi aktif dengan target tetap, withdraw, serta delete draft yang belum pernah tayang.
6. Pastikan latest yang sudah dibaca tidak membuka modal setelah reload; Detail tidak menandai; user lain dan update ID baru memiliki penanda terpisah. Tidak ada request mark-as-read.
7. Periksa q/page kembali lewat breadcrumb dari detail, pagination kosong/di luar hasil, filter status admin, error jaringan/retry dan detail 404. Pastikan network request tidak membawa sort_by/sort_order atau field tidak dikenal.
8. Uji viewport 320/390, tablet, desktop, ringkasan panjang, Markdown tabel/kode panjang, keyboard-only, zoom 200%, dan keyboard perangkat mobile. Verifikasi focus return setelah dialog ditutup serta tidak ada konflik dengan CreateShipmentModal.

Fixture lokal dapat dibuka dari Vite dev server:

```text
/test/updates-ui.html?screen=list&as=multi&width=320
/test/updates-ui.html?screen=new&as=super_admin&width=1200
/test/updates-ui.html?frame=1&screen=detail&as=multi&empty=1&media=1
/test/updates-ui.html?screen=detail&as=driver&long=1&width=320
/test/updates-ui.html?screen=list&as=multi&newid=1
/test/updates-ui.html?screen=list&as=user&empty=1
/test/updates-ui.html?screen=list&as=multi&error=1
/test/updates-ui.html?screen=missing&as=multi
```

Gunakan `frame=1` untuk halaman langsung; tanpa itu, selector lebar mengatur iframe. `nav=menu_v1` memilih V1, default fixture V2. Data mutasi fixture hilang setelah reload; localStorage hanya memakai identitas akun fixture. Jangan memakai halaman ini sebagai bukti integration test database.

`media=1` menyediakan gambar SVG, GIF animasi, dan MP4 satu detik yang dibuat sebagai fixture lokal. Gunakan `screen=draft`, lalu Edit untuk mencoba media yang sama dalam editor. Tes `updatesHelper.test.mjs` mencakup sanitasi HTML/media dan posisi seleksi tombol video. Fullscreen dapat ditutup dengan Escape dan fokus keyboard tetap berada di editor selama fullscreen.

Commit message yang disarankan, belum menjalankan commit:

```text
feat(updates): add release notes management and global announcements
```
