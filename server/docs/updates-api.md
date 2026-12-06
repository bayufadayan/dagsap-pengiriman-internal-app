# Updates dan scheduled announcements: kontrak Backend

## Perubahan target lokasi dan modal

Ketentuan berikut menggantikan bagian lama yang hanya menyebut target role. `POST` dan `PATCH` admin menerima `target_location_ids` (null untuk semua lokasi, atau array ID lokasi unik yang tidak kosong) dan `modal_expires_at` (tanggal ISO atau null). Respons admin menyertakan kedua field serta `modal_stopped_at`. Target lokasi yang sudah tayang terkunci seperti target role. Waktu akhir modal harus setelah waktu publikasi.

`POST /api/admin/updates/:id/stop-modal` menghentikan modal untuk pembaruan yang sudah tayang; pengulangan aman. Endpoint ini memerlukan super admin dan mencatat audit. Penghentian atau kedaluwarsa modal tidak menghapus akses daftar/detail pembaruan.

Endpoint publik memerlukan `default_location_id` user yang tidak null serta kecocokan role dan lokasi. Data lama tanpa target lokasi berlaku untuk semua lokasi. Endpoint `/latest` memilih pembaruan terbaru yang cocok terlebih dahulu; jika modalnya dihentikan atau berakhir, hasilnya null tanpa mencari pembaruan sebelumnya.

Implementasi Backend untuk release notes SPID. Dokumen ini menjadi kontrak integrasi Frontend; tidak ada implementasi UI pada perubahan ini.

Semua ID, nama, waktu, dan isi release notes pada contoh JSON adalah data ilustrasi, bukan record database pengguna.

## 1. Cakupan dan konvensi

- Tepat dua tabel baru: `updates` dan `development_suggestions`. Tidak ada perubahan kolom tabel existing.
- Saran pengembangan hanya memiliki migration, model, dan association; belum ada endpoint atau workflow.
- Tidak ada dependency baru, seed, cron, polling, WebSocket, tabel sequence, maupun penyimpanan status baca.
- Semua endpoint memerlukan `Authorization: Bearer <access_token>`. Middleware existing memeriksa akun aktif dan membangun `req.user.roles` dari role utama serta `user_roles`.
- Endpoint admin memerlukan salah satu role pengguna berupa `super_admin`. Memilih role navigasi lain tidak menghilangkan hak multi-role tersebut.
- Body menggunakan JSON. Field body/query yang tidak tercantum ditolak dengan 400. ID mengikuti compact ID existing: empat digit diikuti tanda hubung dan 16 karakter hex lowercase, panjang 21; generator menggunakan prefix `YYMM` Jakarta.
- `version` tidak memiliki prefiks `v`; prefiks tampilan menjadi urusan FE.
- Respons mengikuti `{ success, message, data }`. Semua waktu respons diserialisasi sebagai ISO 8601 UTC, misalnya `2026-11-01T01:00:00.000Z`.

## 2. Content dan validasi

Contoh content lengkap:

```json
{
  "target_roles": ["pic", "driver"],
  "general": {
    "summary": "Peningkatan stabilitas SPID.",
    "markdown": "## Umum\n\n- Perbaikan stabilitas."
  },
  "pic": {
    "summary": "Riwayat Box tersedia.",
    "markdown": "## Riwayat Box\n\n- Box keluar dan masuk."
  },
  "driver": {
    "summary": "Riwayat Trip tersedia.",
    "markdown": "## Riwayat Trip\n\n- Perjalanan dan bukti foto."
  }
}
```

| Field                                         | Aturan                                                                                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `base_version`                                | String `YYYY.MM`; bulan 01 sampai 12, contoh `2026.10`                                                                                        |
| `title`                                       | String di-trim, 1 sampai 200 karakter                                                                                                         |
| `content.target_roles`                        | Wajib, array 1 sampai 5 role unik dari `user`, `pic`, `driver`, `courier`, `super_admin`, atau hanya `["all"]`                                |
| `content.general`                             | Opsional; konten bersama, bukan penentu audience                                                                                              |
| `content.user/pic/driver/courier/super_admin` | Masing-masing opsional, berupa satu blok lengkap                                                                                              |
| Setiap blok `summary`                         | Wajib jika blok disertakan, di-trim, 1 sampai 500 karakter                                                                                    |
| Setiap blok `markdown`                        | Wajib jika blok disertakan, 1 sampai 20.000 karakter, tidak boleh hanya whitespace; disimpan mentah, tanpa trim, konversi HTML, atau eksekusi |

Setiap target harus memiliki `general` atau blok role-nya sendiri. Untuk `["all"]`, `general` cukup; jika tidak ada `general`, kelima blok role harus tersedia. `all` tidak dapat dicampur role lain. Object dan blok content bersifat strict: field tak dikenal ditolak. Blok role yang bukan target boleh disimpan untuk administrasi, tetapi tidak dikirim ke pengguna publik.

`PATCH.content` adalah penggantian object content secara utuh, bukan deep merge. FE harus mengirim kembali `target_roles` dan semua blok yang ingin dipertahankan. Tidak ada batas minimum jumlah item Markdown selain teks tidak kosong.

Batas HTTP existing tetap berlaku: `express.json()` menggunakan batas default 100 KB untuk keseluruhan request. Gabungan enam blok atau teks multibyte dapat mencapai batas ini sebelum batas per-field. Perubahan ini tidak menaikkan limit global aplikasi.

## 3. Waktu dan lifecycle

`publish_at` menerima ISO datetime dengan `T`, minimal jam dan menit. Input tanpa zona dianggap Asia/Jakarta (`+07:00`); input `Z` atau offset eksplisit menunjuk instant yang diberikan.

```json
{ "publish_at": "2026-11-01T08:00" }
```

Sama dengan `2026-11-01T08:00:00+07:00` atau `2026-11-01T01:00:00Z`. Tanggal lokal seperti `01/11/2026 08:00` dan tanggal tanpa jam ditolak. Database mengikuti konfigurasi timezone existing; deployment harus memastikan `TIMEZONE=+07:00` konsisten pada runtime dan Sequelize CLI. Waktu aplikasi/server harus tersinkronisasi.

| Status tersimpan                   | `publication_state` | Makna                                                     |
| ---------------------------------- | ------------------- | --------------------------------------------------------- |
| `draft`                            | `draft`             | Belum tayang, termasuk draft yang menyimpan rencana waktu |
| `published`, waktu > saat request  | `scheduled`         | Belum boleh terlihat publik                               |
| `published`, waktu <= saat request | `published`         | Aktif                                                     |
| `withdrawn`                        | `withdrawn`         | Ditarik; tidak terlihat publik                            |

Publikasi selalu mengisi `publish_at`. Scheduled tidak memiliki enum DB tersendiri. Pada tepat waktu jadwal, filter publik sudah memenuhi syarat tanpa proses background atau update status DB.

| Kondisi saat operasi | Operasi yang diizinkan                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| Draft                | Edit judul/content/target, simpan atau hapus rencana jadwal, publish sekarang/jadwalkan, hapus permanen |
| Scheduled            | Edit judul/content/target; ubah jadwal ke waktu mendatang; cancel menjadi draft                         |
| Published aktif      | Koreksi judul/content dengan target role tetap; withdraw                                                |
| Withdrawn            | Baca melalui admin saja; tidak dapat diedit, dihapus, dibatalkan, atau diterbitkan ulang                |

Tidak ada jalur aktif → draft atau withdrawn → draft. Karena itu, versi yang pernah tayang selalu mempertahankan record, ID dan nomor; tidak diperlukan kolom tambahan untuk penanda pernah tayang. Jaminan ini berlaku melalui API ini, bukan terhadap edit database manual. Perubahan target substantif setelah tayang memerlukan update baru. Urutan array target boleh berubah selama himpunannya tetap sama.

Scheduled yang ingin dihapus harus dibatalkan dahulu, lalu dihapus sebagai draft. Scheduled yang ingin diterbitkan lebih cepat/sekarang harus dibatalkan dahulu lalu dipublikasikan lagi. Setelah jadwal tercapai, operasi cancel akan ditolak; gunakan withdraw. `withdraw` tidak digunakan untuk membatalkan scheduled.

## 4. API admin

Prefix `/api/admin/updates`. Seluruh operasi dilindungi middleware existing `authenticate` dan `authorize([ROLE.SUPER_ADMIN])` sebelum routing fitur lain.

### Daftar endpoint

`AdminDetail` dan `AdminListItem` dijelaskan pada bagian bentuk respons. Semua endpoint ID menggunakan validasi ID dan menghasilkan 404 jika record tidak ditemukan. Query hanya diperbolehkan pada list; endpoint lain menolak query tambahan.

| Method | URL                                      | Query/body                                                 | Respons sukses                                                            |
| ------ | ---------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------- |
| GET    | `/api/admin/updates`                     | Query list di bawah                                        | 200, `data: { rows: AdminListItem[], pagination }`                        |
| GET    | `/api/admin/updates/base-versions`       | Tanpa query/body                                           | 200, `data: { rows: [{ base_version, latest_release_number }] }`          |
| GET    | `/api/admin/updates/:id`                 | Tanpa query/body                                           | 200, `data: AdminDetail`                                                  |
| POST   | `/api/admin/updates`                     | `{ mode, base_version, title, content }` wajib             | 201, `data: AdminDetail`, selalu draft                                    |
| PATCH  | `/api/admin/updates/:id`                 | Minimal satu dari `{ title, content, publish_at }`         | 200, `data: AdminDetail`                                                  |
| DELETE | `/api/admin/updates/:id`                 | Tanpa body atau `{}`                                       | 200, `data: null`, hanya draft                                            |
| POST   | `/api/admin/updates/:id/publish`         | Tanpa body, `{}`, atau `{ publish_at: ISOString \| null }` | 200, `data: AdminDetail`                                                  |
| POST   | `/api/admin/updates/:id/cancel-schedule` | Tanpa body atau `{}`                                       | 200, `data: AdminDetail` menjadi draft, waktu null                        |
| POST   | `/api/admin/updates/:id/withdraw`        | Tanpa body atau `{}`                                       | 200, `data: AdminDetail` menjadi withdrawn, waktu publikasi dipertahankan |

### Query list admin

| Parameter      | Default       | Validasi/perilaku                                                                                                                     |
| -------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `page`         | 1             | Integer 1 sampai 1.000.000                                                                                                            |
| `limit`        | 10            | Integer 1 sampai 100                                                                                                                  |
| `q`            | String kosong | Di-trim, maksimal 120 karakter; pencarian substring case-insensitive pada title atau version; `%` dan `_` mengikuti wildcard SQL LIKE |
| `status`       | Tidak ada     | Salah satu `draft`, `scheduled`, `published`, `withdrawn`; `published` hanya aktif, bukan scheduled                                   |
| `base_version` | Tidak ada     | Format `YYYY.MM`                                                                                                                      |

Tanpa filter status, semua status ikut. Urutan list admin `created_at DESC, id DESC`. Count dan rows menggunakan filter yang sama. Creator diambil bersama query menggunakan association, bukan query per record. List tidak mengirim content; ambil detail untuk editor.

`base-versions` mengembalikan semua base version yang masih memiliki record, termasuk draft/withdrawn, terurut descending. `latest_release_number` adalah angka maksimum record tersisa, bukan jumlah record. Endpoint ini menggunakan agregasi DB dan tidak memakai pagination.

### Create: versi baru

```json
{
  "mode": "new",
  "base_version": "2026.11",
  "title": "Pembaruan November",
  "content": {
    "target_roles": ["all"],
    "general": {
      "summary": "Peningkatan stabilitas aplikasi.",
      "markdown": "## Pembaruan November\n\n- Perbaikan stabilitas."
    }
  }
}
```

Jika base belum ada, menghasilkan `2026.11/1`. Jika sudah ada, 409 dengan pesan `Versi utama sudah ada. Gunakan mode existing untuk menambah versi.`

### Create: tambahan versi

```json
{
  "mode": "existing",
  "base_version": "2026.10",
  "title": "Riwayat operasional",
  "content": {
    "target_roles": ["pic", "driver"],
    "general": {
      "summary": "Riwayat operasional tersedia.",
      "markdown": "## Riwayat\n\nLihat menu riwayat sesuai role Anda."
    },
    "pic": {
      "summary": "Riwayat Box tersedia.",
      "markdown": "## Box\n\n- Box keluar dan masuk."
    },
    "driver": {
      "summary": "Riwayat Trip tersedia.",
      "markdown": "## Trip\n\n- Perjalanan dan bukti foto."
    }
  }
}
```

Jika maksimum record base ini `/3`, menghasilkan `/4`. Base tidak ada → 409, `Versi utama belum ada. Gunakan mode new.` Identitas pembuat diambil dari sesi/JWT terverifikasi, bukan body. `id`, `created_by_id`, `release_number`, `version`, `status` dan jadwal pada create ditolak.

### Edit dan publish

Contoh edit draft atau scheduled:

```json
{
  "title": "Riwayat operasional diperbarui",
  "publish_at": "2026-11-01T08:00:00+07:00"
}
```

Pada PATCH, waktu non-null wajib masih di masa depan. Draft boleh menyimpan waktu tersebut tanpa menjadi scheduled; baru `/publish` mengubah status tersimpan. Draft menerima `publish_at: null` untuk menghapus rencana waktu. Scheduled tidak menerima null: gunakan `/cancel-schedule`. Pada update aktif, setiap field `publish_at`, termasuk null, ditolak 409.

`/publish` hanya menerima draft dan memvalidasi kembali content tersimpan:

- `{ "publish_at": "<waktu mendatang>" }`: jadwalkan ke waktu tersebut.
- Body kosong atau `{}`: gunakan rencana waktu draft jika masih mendatang; jika tidak ada/sudah lewat, terbitkan sekarang.
- `{ "publish_at": null }`: terbitkan sekarang, sekalipun draft menyimpan waktu mendatang.
- Waktu valid yang sudah lewat: terbitkan sekarang dengan timestamp saat ini, bukan backdate.

Edit koreksi aktif hanya menerima title/content. ID, base, nomor, versi, status, pembuat tidak dapat diedit pada status apa pun. Mengubah target setelah aktif → 409. Withdrawn merupakan terminal state pada versi API ini.

### Bentuk respons admin

Contoh respons detail atau mutasi yang berhasil (`AdminDetail`):

```json
{
  "success": true,
  "message": "Detail pembaruan admin berhasil diambil",
  "data": {
    "id": "2610-aabbccddeeff0011",
    "version": "2026.10/4",
    "base_version": "2026.10",
    "release_number": 4,
    "title": "Riwayat operasional",
    "target_roles": ["pic", "driver"],
    "status": "published",
    "publication_state": "published",
    "publish_at": "2026-10-25T01:00:00.000Z",
    "created_at": "2026-10-24T03:00:00.000Z",
    "updated_at": "2026-10-25T01:00:00.000Z",
    "created_by": { "id": "2601-0011223344556677", "name": "Admin SPID" },
    "content": {
      "target_roles": ["pic", "driver"],
      "general": {
        "summary": "Riwayat operasional tersedia.",
        "markdown": "## Riwayat\n\nLihat menu riwayat."
      },
      "pic": {
        "summary": "Riwayat Box tersedia.",
        "markdown": "## Box\n\n- Box keluar dan masuk."
      },
      "driver": {
        "summary": "Riwayat Trip tersedia.",
        "markdown": "## Trip\n\n- Perjalanan dan bukti foto."
      }
    }
  }
}
```

`AdminListItem` memiliki semua field di atas kecuali `content`. `created_by` berisi ID dan nama saja, bukan email atau data akun lengkap. Draft memiliki `publish_at: null` kecuali sudah menyimpan rencana waktu. Status respons tetap `published` untuk scheduled; gunakan `publication_state` untuk label efektif.

Pesan sukses per endpoint:

| Operasi          | `message`                                 |
| ---------------- | ----------------------------------------- |
| List             | `Daftar pembaruan admin berhasil diambil` |
| Base versions    | `Daftar versi utama berhasil diambil`     |
| Detail           | `Detail pembaruan admin berhasil diambil` |
| Create           | `Draft pembaruan berhasil dibuat`         |
| Patch            | `Pembaruan berhasil diperbarui`           |
| Delete           | `Draft pembaruan berhasil dihapus`        |
| Publish sekarang | `Pembaruan berhasil dipublikasikan`       |
| Schedule         | `Pembaruan berhasil dijadwalkan`          |
| Cancel           | `Jadwal pembaruan berhasil dibatalkan`    |
| Withdraw         | `Pembaruan berhasil ditarik`              |

## 5. API pengguna terautentikasi

Kata publik berarti seluruh role terautentikasi, bukan akses anonim. `super_admin` menggunakan aturan audience yang sama jika mengakses endpoint publik; akses semua record hanya melalui endpoint admin.

| Method | URL                   | Query                                                     | Sukses                                                      |
| ------ | --------------------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| GET    | `/api/updates/latest` | Tidak ada                                                 | 200, satu `PublicUpdate` atau null                          |
| GET    | `/api/updates`        | `page`, `limit`, `q`, validasi/default sama seperti admin | 200, `{ rows: PublicUpdate[], pagination }`                 |
| GET    | `/api/updates/:id`    | Tidak ada                                                 | 200, satu `PublicUpdate`; 404 jika hilang atau tidak berhak |

Semua GET tanpa body. List publik tidak menerima filter status/base/role. `PublicUpdate` selalu memiliki field yang sama: `id`, `version`, `title`, `publish_at`, `target_roles`, dan `content`. Tidak mengirim pembuat, timestamp administrasi, status, atau content mentah DB.

### Contoh latest: pengguna `user + pic + driver`

```json
{
  "success": true,
  "message": "Pembaruan terbaru berhasil diambil",
  "data": {
    "id": "2610-aabbccddeeff0011",
    "version": "2026.10/4",
    "title": "Riwayat operasional",
    "publish_at": "2026-10-25T01:00:00.000Z",
    "target_roles": ["driver", "pic"],
    "content": {
      "general": {
        "summary": "Riwayat operasional tersedia.",
        "markdown": "## Riwayat\n\nLihat menu riwayat."
      },
      "driver": {
        "summary": "Riwayat Trip tersedia.",
        "markdown": "## Trip\n\n- Perjalanan dan bukti foto."
      },
      "pic": {
        "summary": "Riwayat Box tersedia.",
        "markdown": "## Box\n\n- Box keluar dan masuk."
      }
    }
  }
}
```

Role `user` tidak muncul karena tidak ditargetkan. Walaupun DB menyimpan blok `courier`/`super_admin`, blok itu tidak ikut. Array target tidak memiliki urutan presentasi yang dijamin; FE jangan bergantung pada urutannya.

### Contoh list: pengguna `user + pic`

```json
{
  "success": true,
  "message": "Daftar pembaruan berhasil diambil",
  "data": {
    "rows": [
      {
        "id": "2610-aabbccddeeff0011",
        "version": "2026.10/4",
        "title": "Riwayat operasional",
        "publish_at": "2026-10-25T01:00:00.000Z",
        "target_roles": ["pic"],
        "content": {
          "general": {
            "summary": "Riwayat operasional tersedia.",
            "markdown": "## Riwayat\n\nLihat menu riwayat."
          },
          "pic": {
            "summary": "Riwayat Box tersedia.",
            "markdown": "## Box\n\n- Box keluar dan masuk."
          }
        }
      }
    ],
    "pagination": { "page": 1, "limit": 10, "totalData": 1, "totalPage": 1 }
  }
}
```

`totalData` hanya menghitung record yang boleh dilihat dengan filter yang sama. Tidak ada kecocokan → `rows: []`, `totalData: 0`, `totalPage: 0`. Page di luar hasil tetap mengembalikan rows kosong dengan total sesuai hasil filter.

### Contoh detail: pengguna `user + pic`

```json
{
  "success": true,
  "message": "Detail pembaruan berhasil diambil",
  "data": {
    "id": "2610-aabbccddeeff0011",
    "version": "2026.10/4",
    "title": "Riwayat operasional",
    "publish_at": "2026-10-25T01:00:00.000Z",
    "target_roles": ["pic"],
    "content": {
      "general": {
        "summary": "Riwayat operasional tersedia.",
        "markdown": "## Riwayat\n\nLihat menu riwayat."
      },
      "pic": {
        "summary": "Riwayat Box tersedia.",
        "markdown": "## Box\n\n- Box keluar dan masuk."
      }
    }
  }
}
```

Target `["all"]` tetap ditampilkan `["all"]`; content berisi general jika ada, ditambah hanya blok milik role pengguna. `content` respons publik tidak mengulang field target_roles.

Jika tidak ada latest yang relevan:

```json
{ "success": true, "message": "Pembaruan terbaru berhasil diambil", "data": null }
```

### Privasi, SQL, dan urutan

Repository menerapkan kondisi `status = published`, `publish_at <= now`, dan OR `JSON_CONTAINS(content, '["role"]', '$.target_roles')` untuk `all` serta setiap role sah dari `req.user.roles`. Filter ini digunakan di database untuk latest, detail, serta rows/count list sebelum pagination. Role dari request client tidak digunakan.

Fungsi SQL dibentuk dengan Sequelize `fn`, `col`, `where` dan escaping dialect, bukan interpolasi string SQL dari pengguna. Search juga masuk melalui ekspresi Sequelize. Tidak ada pengambilan semua updates ke memory untuk difilter. Query tidak bergabung ke tabel multi-role sehingga record/count tidak terduplikasi.

Setelah query, mapper whitelist field publik dan hanya memilih general serta blok role yang sekaligus dimiliki dan ditargetkan. `target_roles` publik adalah irisan target dengan role pengguna (atau `["all"]`), bukan seluruh target admin. General tidak dapat memberikan akses jika audience tidak cocok.

Urutan publik selalu `publish_at DESC, id DESC`, termasuk tie-breaker latest. Contoh `2026.11/1` terbit 1 November dan `2026.10/4` terbit 5 November: yang kedua menjadi latest jika relevan. Update global lebih baru yang tidak relevan tidak menghalangi update lama yang relevan. Detail hilang, draft, future scheduled, withdrawn, dan salah audience semuanya menghasilkan 404 yang sama.

## 6. Error

| HTTP | Kondisi                                                                                                                                                |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 400  | Body/query/ID/content/tanggal invalid, field tak dikenal, PATCH kosong, waktu PATCH tidak mendatang                                                    |
| 401  | Token tidak ada/invalid/expired atau akun tidak aktif, mengikuti middleware existing                                                                   |
| 403  | Pengguna terautentikasi tidak memiliki role super_admin pada endpoint admin                                                                            |
| 404  | Record tidak ada atau tidak boleh terlihat melalui endpoint publik                                                                                     |
| 409  | Mode/base tidak sesuai, batas unsigned tercapai, konflik nomor gagal setelah retry, transisi status terlarang, perubahan audience/jadwal setelah aktif |
| 413  | Payload melebihi batas parser JSON existing                                                                                                            |
| 500  | Kegagalan infrastruktur/database/audit di luar error bisnis, mengikuti error handler existing                                                          |

Contoh validasi:

```json
{
  "success": false,
  "message": "Validasi data gagal",
  "data": [
    { "field": "content.pic", "message": "Konten umum atau konten pic wajib tersedia" }
  ]
}
```

Contoh detail tidak ditemukan/tidak berhak:

```json
{ "success": false, "message": "Pembaruan tidak ditemukan", "data": null }
```

Error transisi memakai pesan spesifik, misalnya `Hanya draft yang dapat dipublikasikan`, `Gunakan cancel-schedule untuk membatalkan jadwal`, atau `Target role pembaruan yang sudah tayang tidak dapat diubah. Buat pembaruan baru.` FE sebaiknya memakai HTTP status dan menampilkan message, bukan mencocokkan string untuk business logic.

## 7. Struktur tabel dan indeks

### `updates`

| Kolom          | Tipe MySQL                            | Null/default                                              |
| -------------- | ------------------------------------- | --------------------------------------------------------- |
| id             | VARCHAR(21), PK                       | Tidak null; ID dibuat model menggunakan generateCompactId |
| base_version   | VARCHAR(7)                            | Tidak null                                                |
| release_number | INTEGER UNSIGNED                      | Tidak null                                                |
| version        | VARCHAR(30)                           | Tidak null                                                |
| title          | VARCHAR(200)                          | Tidak null                                                |
| content        | JSON                                  | Tidak null                                                |
| status         | ENUM('draft','published','withdrawn') | Tidak null, default draft                                 |
| publish_at     | DATETIME(3)                           | Nullable                                                  |
| created_by_id  | VARCHAR(21), FK users.id              | Tidak null                                                |
| created_at     | DATETIME                              | Tidak null, timestamp dikelola Sequelize                  |
| updated_at     | DATETIME                              | Tidak null, timestamp dikelola Sequelize                  |

Indeks: PK id; unique `updates_version_unique(version)`; unique `updates_base_release_unique(base_version, release_number)`; composite `updates_status_publish_at(status, publish_at)` untuk status dan waktu publikasi; indeks `created_by_id`. FK pembuat `ON UPDATE CASCADE ON DELETE RESTRICT`; association `Update.createdBy`.

Penyesuaian kecil dari DATE standar: jadwal memakai presisi milidetik `DATE(3)`/`DATETIME(3)` agar waktu mendatang tidak terpotong ke awal detik sehingga tampil lebih dini. Timestamp existing lainnya tetap mengikuti konvensi proyek.

### `development_suggestions`

| Kolom           | Tipe MySQL                                    | Null/default                   |
| --------------- | --------------------------------------------- | ------------------------------ |
| id              | VARCHAR(21), PK                               | Tidak null; generateCompactId  |
| submitted_by_id | VARCHAR(21), FK users.id                      | Tidak null                     |
| title           | VARCHAR(200)                                  | Tidak null                     |
| description     | TEXT                                          | Tidak null                     |
| status          | ENUM('pending','reviewed','planned','closed') | Tidak null, default pending    |
| admin_notes     | TEXT                                          | Nullable                       |
| reviewed_by_id  | VARCHAR(21), FK users.id                      | Nullable                       |
| reviewed_at     | DATETIME                                      | Nullable                       |
| created_at      | DATETIME                                      | Tidak null, dikelola Sequelize |
| updated_at      | DATETIME                                      | Tidak null, dikelola Sequelize |

Indeks: PK id; `(submitted_by_id, created_at)`; `(status, created_at)`; `reviewed_by_id`. SubmittedBy memakai `ON DELETE RESTRICT`, reviewedBy `ON DELETE SET NULL`, keduanya `ON UPDATE CASCADE`. Association `DevelopmentSuggestion.submittedBy` dan `.reviewedBy`. Tidak ada API untuk tabel ini pada task ini.

Masing-masing migration down hanya menghapus tabelnya sendiri. Tidak memanggil sync, mengubah tabel users, atau melakukan backfill.

## 8. Penomoran, concurrency, dan audit

Create menjalankan satu managed transaction:

1. Cari record dengan release_number tertinggi untuk base yang diminta, memakai `SELECT ... FOR UPDATE`, tanpa filter status.
2. Validasi mode. Base kosong + new → nomor 1; base ada + existing → maksimum + 1; kombinasi lain → 409.
3. Buat draft dengan version hasil gabungan base/nomor dan pembuat terautentikasi.
4. Tulis audit pada transaction yang sama, lalu commit.

Unique version dan unique pasangan base/nomor menjadi perlindungan final, termasuk saat base kosong belum memiliki row untuk dikunci. Konflik unique, deadlock MySQL, atau lock-wait timeout mengulang seluruh transaction maksimal tiga percobaan total. Setelah itu 409: `Nomor versi sedang digunakan oleh request lain. Coba lagi.` Jangan mengandalkan lock saja untuk base kosong. Tidak ada tabel penomoran tambahan.

Record draft dan withdrawn ikut penomoran. Hapus draft tertinggi dapat membuat nomornya dipakai kembali; lubang nomor di bawah record maksimum tidak diisi ulang. Hapus satu-satunya draft suatu base membuat base tersebut tidak ada lagi. Record pernah tayang tidak dapat dihapus lewat API, sehingga nomor tersebut tidak digunakan ulang. Batas maksimum nomor mengikuti unsigned 32-bit, 4.294.967.295.

Mutasi record mengunci row dan mencatat audit dalam transaction yang sama. Jika audit gagal, transaction gagal; tidak ada commit mutasi tanpa audit. Action: `update.create`, `update.update`, `update.publish`, `update.schedule`, `update.cancel_schedule`, `update.withdraw`, `update.delete_draft`, entity_type `update`. Snapshot hanya memuat version, title, status, publish_at, target_roles; patch juga memuat metadata `content_changed`. Markdown panjang tidak diduplikasi ke log.

## 9. Kontrak modal FE

Panggil latest sekali setelah sesi tersedia pada buka/reload aplikasi. Gunakan ID user dan ID update sebagai identitas penanda localStorage. Hanya latest yang menjadi kandidat modal; jika sudah dibaca, jangan mencari update lama yang belum dibaca.

Tampilkan ringkasan general dan blok role yang diberikan API. Tombol Lihat Detail tidak menandai dibaca; hanya Saya Sudah Membaca yang menyimpan penanda lokal. Koreksi aktif mempertahankan ID sehingga tidak memunculkan ulang modal yang sudah dibaca. Halaman daftar/detail tetap tersedia sesuai audience. Render Markdown secara aman di FE; jangan mengeksekusi kode atau mempercayai raw HTML. Tidak ada endpoint mark-as-read atau penyimpanan baca di server.

## 10. File baru dan berubah

Semua path berikut relatif terhadap `server/`.

File baru:

- `src/database/migrations/20261025000000-create-updates.cjs`
- `src/database/migrations/20261025000100-create-development-suggestions.cjs`
- `src/database/models/update.js`
- `src/database/models/development-suggestion.js`
- `src/modules/update/update.validation.js`
- `src/modules/update/update.helper.js`
- `src/modules/update/update.repository.js`
- `src/modules/update/update.service.js`
- `src/modules/update/update.controller.js`
- `src/modules/update/update.route.js`
- `src/modules/admin/update/update.validation.js`
- `src/modules/admin/update/update.service.js`
- `src/modules/admin/update/update.controller.js`
- `src/modules/admin/update/update.route.js`
- `test/updates.test.js`
- `docs/updates-api.md`

File berubah:

- `src/database/models/index.js`: registrasi dua model sebelum association.
- `src/shared/constants/enum.constants.js`: dua enum baru tanpa mengubah nilai existing.
- `src/modules/admin/admin.route.js`: mount pengelolaan di balik guard super_admin.
- `src/app.js`: mount endpoint pengguna `/api/updates`.

## 11. Verifikasi dan batasannya

Perintah dari folder server, menggunakan dependency yang sudah terpasang:

```powershell
node --test test/updates.test.js test/operational-history.test.js
```

Hasil: 45 pengujian lolos, terdiri dari 26 updates dan 19 regresi operational history. Pengujian updates mencakup validasi, input override, raw Markdown, WIB/UTC, multi-role, audience all, batas waktu scheduled, latest relevan, pagination, filter/search SQL, numbering dan retry pada base baru/existing, batas unsigned, state transitions, audit wiring/failure, schema/association, serta HTTP route publik dan admin.

ESLint dan Prettier dijalankan hanya pada file perubahan. Tidak ada script lint di package.json. Script `npm test` existing menunjuk `jest --coverage`, tetapi Jest tidak terpasang; pengujian menggunakan runner bawaan Node tanpa dependency baru. Tidak menjalankan formatter seluruh repo karena akan menyentuh file di luar scope.

Batas verifikasi:

- QueryInterface migration up/down dieksekusi dengan `sequelize.query` di-mock untuk memeriksa DDL MySQL kedua tabel, unique index, FK, JSON dan DATETIME(3); bukan eksekusi DDL ke MySQL live.
- SQL query publik dibangkitkan oleh Sequelize dialect MySQL asli, tetapi eksekusi query di-mock. Kompatibilitas server MySQL aktual tetap perlu diverifikasi di staging.
- Concurrent create disimulasikan melalui dua request service paralel, konflik unique, dan retry; locking, deadlock, rollback dan isolation level InnoDB belum diuji live.
- HTTP test menjalankan Express dan router/middleware asli di localhost dengan JWT verification serta model database di-mock. Tidak mengubah secret atau data pengguna.
- Kegagalan audit diuji untuk propagasi error dan pemakaian transaction yang sama; efek rollback fisik memerlukan integration test database.
- Database yang terkonfigurasi tidak dimigrasikan dan aplikasi production tidak dijalankan ulang dalam pekerjaan ini.

## 12. Migration, deployment dan kompatibilitas

1. Backup database dan uji pada database staging terisolasi terlebih dahulu. Pastikan tabel users dan admin_action_logs existing sudah tersedia, engine transaksional InnoDB, dukungan native JSON/JSON_CONTAINS dan DATETIME(3), serta timezone konfigurasi konsisten. Tidak menambahkan kebutuhan ENV baru.
2. Dari folder server, periksa migration tertunda dengan `npx sequelize-cli db:migrate:status` menggunakan CLI existing. Pastikan yang akan diterapkan sesuai rencana deployment; perintah migrate juga menjalankan migration existing yang masih pending.
3. Jalankan `npm run db:migrate` pada environment yang telah diverifikasi. Dua migration baru membuat updates dan development_suggestions beserta indeks/FK. Jangan memakai sequelize.sync().
4. Jalankan pengujian otomatis di atas. Di staging, jalankan create serentak pada base baru dan existing, veriksa nomor unik, audit commit/rollback, dan uji up/down pada database disposable.
5. Smoke test HTTP menggunakan JWT nyata untuk user, PIC, driver, multi-role dan super_admin: create draft, jadwalkan beberapa detik mendatang, cek invisibilitas sebelum dan visibilitas sesudah jadwal, koreksi, cancel, withdraw, pagination dan latest.
6. Deploy/restart proses Backend mengikuti workflow hosting existing setelah migration sukses. Baru integrasikan FE dengan kontrak ini; jangan menjalankan smoke test mutasi terhadap production tanpa persetujuan operasional.

Rollback migration bersifat destruktif karena down menghapus data fitur. Hanya lakukan pada database disposable atau dengan backup/persetujuan; jangan menjalankan undo-all. Pada rollback aplikasi tanpa rollback schema, dua tabel tambahan tidak mengubah kontrak endpoint lama.

Tidak ada breaking change yang dimaksudkan pada API existing atau schema existing. Pertimbangan integrasi: endpoint baru wajib auth; status efektif scheduled berbeda dari status DB; withdrawn terminal; edit content adalah full replacement; audience aktif immutable; localStorage sepenuhnya urusan FE. FK baru RESTRICT dapat menolak penghapusan akun yang telah menjadi pembuat update/pengirim saran; mekanisme nonaktifkan akun existing tetap dapat digunakan.

Commit message yang disarankan (belum menjalankan commit):

```text
feat(updates): add role-based release notes and scheduled publishing
```
