# Kontrak API riwayat operasional SPID

Semua endpoint menggunakan `Authorization: Bearer <token>` dan response standar SPID.
Role diperiksa melalui seluruh role akun oleh middleware existing. Ketiga endpoint
bersifat read-only. Tidak ada perubahan database, dependency, atau workflow operasional.

## Query, tanggal, dan pagination

| Parameter       | Ketentuan                                                                      |
| --------------- | ------------------------------------------------------------------------------ |
| `q`             | Teks pencarian case-insensitive, trim, default `""`, maksimal 120 karakter.    |
| `date_from`     | Opsional, tanggal kalender valid `YYYY-MM-DD` di Asia/Jakarta.                 |
| `date_to`       | Opsional, tanggal kalender valid `YYYY-MM-DD` di Asia/Jakarta.                 |
| `limit`         | Bilangan bulat 1 sampai 100, default 10.                                       |
| `page`          | Trip/courier saja, bilangan bulat 1 sampai 1000000, default 1.                 |
| `outgoing_page` | Box saja, batas yang sama seperti `page`, default 1.                           |
| `incoming_page` | Box saja, batas yang sama seperti `page`, default 1.                           |
| `type`          | Trip saja, hanya `standard`, default `standard`. Executive ditolak dengan 400. |

Parameter yang tidak dikenal ditolak dengan 400, termasuk `user_id`, `courier_id`,
`location_id`, dan `page` pada endpoint box. Identitas selalu berasal dari user login.

Jika kedua tanggal diisi, `date_from <= date_to`. Filter boleh hanya satu batas.
Awal hari pertama inklusif, awal hari setelah `date_to` eksklusif.
Contoh tanggal 2026-10-25 berarti `[2026-10-24T17:00:00.000Z, 2026-10-25T17:00:00.000Z)`.
Tanpa filter tanggal, seluruh tanggal penyelesaian termasuk hari ini dapat tampil.
Timestamp JSON mengikuti serialisasi Date existing (ISO 8601 UTC); frontend
menggunakan Asia/Jakarta untuk pengelompokan tanggal dan tampilan jam.

Pagination dilakukan oleh database. `totalData` adalah jumlah seluruh record setelah
filter, `totalPage = ceil(totalData / limit)`. Hasil kosong memiliki `rows: []`,
`totalData: 0`, `totalPage: 0`. Halaman melampaui jumlah halaman juga menghasilkan
`rows: []`, dengan total sebenarnya tetap dikembalikan.

Pencarian memakai Sequelize `LOWER(column) LIKE '%q%'`, sehingga tidak bergantung
pada collation case-insensitive. Karakter `%` dan `_` mengikuti wildcard LIKE existing.

## GET /api/boxes/history

Akses: `pic`.

Outgoing: `location_id` sama dengan default location akun. Incoming:
`destination_location_id` sama dengan default location akun. Keduanya hanya
`BOXES_STATUS.COMPLETED`, tanpa bergantung pada keberadaan trip.
Sorting masing-masing: `completed_at DESC`, `id DESC`.
Pencarian: kode dan nama box. Filter tanggal: `boxes.completed_at`.
`q`, `limit`, dan tanggal berlaku pada kedua kategori; nomor halaman independen.

Contoh request:

```http
GET /api/boxes/history?outgoing_page=1&incoming_page=2&limit=10&q=dokumen&date_from=2026-10-01&date_to=2026-10-25
Authorization: Bearer <token>
```

Contoh response 200 (data ilustrasi):

```json
{
  "success": true,
  "message": "Riwayat box berhasil diambil",
  "data": {
    "location": { "id": "2026-0000000000000001", "code": "BGR", "name": "Bogor" },
    "outgoing": {
      "rows": [
        {
          "id": "2026-0000000000000010",
          "code": "BOX-20261024-001",
          "name": "Box Dokumen",
          "box_date": "2026-10-24",
          "status": "completed",
          "shipment_count": 3,
          "location": { "id": "2026-0000000000000001", "code": "BGR", "name": "Bogor" },
          "destination_location": {
            "id": "2026-0000000000000002",
            "code": "JKT",
            "name": "Jakarta"
          },
          "driver_trip": {
            "id": "2026-0000000000000020",
            "code": "TRIP-20261024-001",
            "status": "completed",
            "driver": { "id": "2026-0000000000000030", "name": "Ahmad", "phone": null },
            "from_location": {
              "id": "2026-0000000000000001",
              "code": "BGR",
              "name": "Bogor"
            },
            "to_location": {
              "id": "2026-0000000000000002",
              "code": "JKT",
              "name": "Jakarta"
            },
            "departed_at": "2026-10-24T01:00:00.000Z",
            "arrived_at": "2026-10-24T03:00:00.000Z",
            "completed_at": "2026-10-24T03:00:00.000Z",
            "created_at": "2026-10-24T00:30:00.000Z"
          },
          "locked_at": "2026-10-24T00:15:00.000Z",
          "picked_up_at": "2026-10-24T01:00:00.000Z",
          "completed_at": "2026-10-24T04:00:00.000Z",
          "created_at": "2026-10-24T00:00:00.000Z",
          "updated_at": "2026-10-24T04:00:00.000Z"
        }
      ],
      "pagination": { "page": 1, "limit": 10, "totalData": 1, "totalPage": 1 }
    },
    "incoming": {
      "rows": [],
      "pagination": { "page": 2, "limit": 10, "totalData": 0, "totalPage": 0 }
    }
  }
}
```

Item memakai `mapBox` existing dengan tambahan additive `location`.
`driver_trip` dan lokasi tujuan dapat `null`. Shipment count menghitung seluruh
record `box_shipments` yang masih tersimpan, termasuk `removed_at` terisi.
Record yang telah dihapus permanen tidak dihitung dan tidak dipulihkan.

## GET /api/driver-trips/history

Akses: `driver`, termasuk akun role driver yang bertugas sebagai kenek.

Hanya `TRIP_STATUS.COMPLETED`, `DRIVER_TRIP_TYPE.STANDARD`, dan user login merupakan
`driver_id` atau `kenek_id`. OR dalam satu query memastikan satu trip satu row.
`trip.my_role` bernilai `driver` atau `kenek`; jika data lama memuat user pada kedua
kolom, `driver` didahulukan. Status box tidak menjadi syarat.
Sorting: `completed_at DESC`, `id DESC`.
Pencarian: kode trip, kode box, nama box. Filter tanggal: `driver_trips.completed_at`.

Contoh request:

```http
GET /api/driver-trips/history?type=standard&page=1&limit=10&q=BOX&date_from=2026-10-24&date_to=2026-10-25
Authorization: Bearer <token>
```

Contoh response 200 (data ilustrasi):

```json
{
  "success": true,
  "message": "Riwayat trip berhasil diambil",
  "data": {
    "rows": [
      {
        "trip": {
          "id": "2026-0000000000000020",
          "code": "TRIP-20261024-001",
          "trip_type": "standard",
          "status": "completed",
          "my_role": "kenek",
          "departed_at": "2026-10-24T01:00:00.000Z",
          "arrived_at": "2026-10-24T03:00:00.000Z",
          "completed_at": "2026-10-24T03:00:00.000Z"
        },
        "driver": { "id": "2026-0000000000000030", "name": "Ahmad" },
        "kenek": { "id": "2026-0000000000000031", "name": "Budi" },
        "box": {
          "id": "2026-0000000000000010",
          "code": "BOX-20261024-001",
          "name": "Box Dokumen",
          "status": "arrived",
          "box_date": "2026-10-24",
          "shipment_count": 3,
          "location": { "id": "2026-0000000000000001", "code": "BGR", "name": "Bogor" },
          "destination_location": {
            "id": "2026-0000000000000002",
            "code": "JKT",
            "name": "Jakarta"
          }
        },
        "delivery_proof": {
          "id": 105,
          "file_url": "/uploads/arrival.jpg",
          "created_at": "2026-10-24T03:00:00.000Z"
        }
      }
    ],
    "pagination": { "page": 1, "limit": 10, "totalData": 1, "totalPage": 1 }
  }
}
```

Identitas, lokasi, status, dan jumlah shipment box mengikuti bentuk dashboard driver.
Jumlah shipment menggunakan semua relasi yang tersimpan, bukan hanya yang aktif.
`driver`, `kenek`, lokasi, dan `delivery_proof` dapat `null` sesuai data existing.

## GET /api/courier/history

Akses: `courier`.

Sumber utama `courier_bag`, dengan `courier_id` user login dan
`COURIER_BAG_STATUS.DELIVERED`. Tidak ada syarat `removed_at IS NULL` maupun
`shipments.status = delivered`. Satu courier bag satu aktivitas, termasuk beberapa
aktivitas ke penerima yang sama. Sorting: `delivered_at DESC`, `id DESC`.
Pencarian: kode shipment dan nama penerima. Filter tanggal: `courier_bag.delivered_at`.

Contoh request:

```http
GET /api/courier/history?page=1&limit=10&q=Siti&date_from=2026-10-24&date_to=2026-10-25
Authorization: Bearer <token>
```

Contoh response 200 (data ilustrasi):

```json
{
  "success": true,
  "message": "Riwayat antar berhasil diambil",
  "data": {
    "rows": [
      {
        "id": "2026-0000000000000040",
        "code": "SHP-001",
        "category": "document",
        "courier_bag_id": 125,
        "bag_status": "delivered",
        "shipment_status": "at_destination",
        "sender": { "id": "2026-0000000000000050", "name": "Rina", "phone": null },
        "recipient": {
          "id": "2026-0000000000000051",
          "name": "Siti",
          "alias": null,
          "phone": null
        },
        "destination_location": {
          "id": "2026-0000000000000002",
          "code": "JKT",
          "name": "Jakarta"
        },
        "item_count": 1,
        "items": [
          {
            "id": 1,
            "position": 1,
            "name": "Dokumen",
            "quantity": 2,
            "description": null,
            "image_url": null
          }
        ],
        "notes": null,
        "added_at": "2026-10-24T04:00:00.000Z",
        "accepted_at": "2026-10-24T04:10:00.000Z",
        "delivering_at": "2026-10-24T04:10:00.000Z",
        "delivered_at": "2026-10-24T05:00:00.000Z",
        "delivery_proof": {
          "id": 108,
          "file_url": "/uploads/handover.jpg",
          "notes": null,
          "created_at": "2026-10-24T05:00:00.000Z"
        }
      }
    ],
    "pagination": { "page": 1, "limit": 10, "totalData": 1, "totalPage": 1 }
  }
}
```

Field shipment mengikuti mapper dashboard courier. `item_count` adalah jumlah baris
item, bukan total `quantity`. Proof menambahkan `notes`. Informasi orang dan item
adalah snapshot shipment existing saat dibaca; tidak ada tabel audit baru.

## Identifikasi foto dan keterbatasan data existing

`delivery_proofs` tidak menyimpan foreign key trip maupun courier bag. Implementasi
ini memakai pencocokan konservatif, bukan mengambil proof terbaru dari shipment pertama:

1. Kandidat proof dan event tracking diambil secara batch hanya untuk aktivitas
   pada halaman hasil, dengan shipment, pengunggah, dan waktu yang sesuai.
2. Waktu proof dan event harus pada detik yang sama dengan `arrived_at` trip atau
   `delivered_at` courier bag. Detik digunakan karena kolom proof/activity existing
   memiliki presisi DATETIME tanpa pecahan detik, sedangkan tracking memakai DATE(3).
3. Trip membutuhkan event `at_destination`/`at_transit` dengan `driver_trip_id`
   terkait dan aktor driver/kenek trip. Relasi shipment box harus masih tersimpan.
4. Courier membutuhkan event `handed_to_recipient`, pengunggah/aktor courier login,
   dan `metadata.courier_bag_id` yang sama dengan aktivitas.
5. Beberapa event pada shipment/detik yang sama, beberapa proof per shipment,
   atau beberapa URL kandidat membuat bukti ambigu. Salinan proof arrival dengan
   URL sama pada shipment berbeda boleh diwakili satu proof.

Tanpa kecocokan tersebut, field `delivery_proof` bernilai `null`. Proses yang
melintasi pergantian detik, event lama tidak lengkap, metadata tidak tersedia,
atau relasi box-shipment sudah terhapus dapat menghasilkan `null` walaupun pernah
ada upload. Hubungan pasti tidak dapat dijamin untuk seluruh data lama tanpa
relasi eksplisit yang saat ini tidak tersedia. Tidak ada pelebaran toleransi waktu
atau perubahan workflow/schema untuk menebak hubungan foto.

## Error response

Seluruh error memakai `{ "success": false, "message": "...", "data": ... }`.

| Status | Kondisi                                                                                                                     |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| 400    | Query invalid, parameter asing, tanggal terbalik, tipe trip unsupported; khusus box, akun PIC belum punya default location. |
| 401    | Token tidak tersedia/invalid/kedaluwarsa, akun tidak aktif atau tidak ditemukan.                                            |
| 403    | Role tidak diizinkan; akses detail box di luar scope.                                                                       |
| 404    | Khusus box: user/lokasi PIC tidak ditemukan; detail box tidak ditemukan.                                                    |
| 500    | Kegagalan server/database, mengikuti error handler existing.                                                                |

Contoh validasi 400 (pesan detail Zod mengikuti versi existing):

```json
{
  "success": false,
  "message": "Validasi data gagal",
  "data": [
    { "field": "date_to", "message": "Tanggal awal tidak boleh melebihi tanggal akhir" }
  ]
}
```

Contoh authentication 401:

```json
{ "success": false, "message": "Token tidak ditemukan", "data": null }
```

Contoh authorization 403:

```json
{ "success": false, "message": "Akses ditolak", "data": null }
```

Contoh lokasi PIC belum tersedia 400:

```json
{ "success": false, "message": "Lokasi akun PIC belum tersedia", "data": null }
```

Contoh lokasi PIC tidak ditemukan 404:

```json
{ "success": false, "message": "Lokasi akun PIC tidak ditemukan", "data": null }
```

Pesan kegagalan database mengikuti handler existing; jangan bergantung pada isi
pesan 500 sebagai kontrak frontend.

## Integrasi frontend

- Detail box dan isinya: `GET /api/boxes/:id/shipments?active_only=false`.
  Response existing memuat `data.box` dan `data.shipments`, termasuk `removed_at`.
  Default `active_only=true`; history harus mengirim `false`.
- Endpoint detail menerima PIC, driver, super admin sesuai route existing.
  PIC lokasi asal dan PIC tujuan completed box memperoleh akses. Akses incoming
  operasional berdasarkan tujuan trip serta akses driver/kenek existing dipertahankan.
  User di lokasi lain tanpa hak existing tetap mendapat 403.
- Gunakan `box.id` untuk detail trip dan `rows[].id` untuk detail box.
- Timeline/grid courier dikelompokkan di frontend berdasarkan `delivered_at` dengan
  zona Asia/Jakarta. Gunakan `courier_bag_id` sebagai key aktivitas, bukan shipment
  ID atau recipient ID. Backend tidak membuat grup today/yesterday/per penerima.
- Bedakan `bag_status` dari `shipment_status`: penyerahan kurir selesai tidak berarti
  penerima sudah mengonfirmasi.
- Selalu tangani `delivery_proof: null`; jangan menggantinya dengan bukti terbaru
  dari endpoint shipment lain karena dapat berasal dari tahapan berbeda.
- Foto yang terpilih memiliki bentuk berbeda: trip memuat `id`, `file_url`,
  `created_at`; courier menambahkan `notes`.

## Verifikasi lokal

Jalankan dari direktori `server`:

```sh
node --test test/operational-history.test.js
```

Suite menggunakan runner bawaan Node dan mock pada batas model Sequelize, tanpa
menambah dependency dan tanpa membaca/menulis record database. Cakupan meliputi
validasi, WIB, query scope/filter/sorting/offset, count historis, mapper, akses detail,
driver/kenek, pemisahan foto, empty state, serta middleware authentication/authorization.
Ini tidak menggantikan uji integrasi pada MySQL dengan data operasional asli.

Hasil verifikasi implementasi (25 Oktober 2026):

- 19 test lulus melalui perintah di atas; tidak ada test gagal atau dilewati.
- SQL MySQL dihasilkan oleh Sequelize asli dengan eksekusi database di-mock;
  alias pencarian, scope, LIMIT, dan tidak adanya collection join pada pagination diperiksa.
- ESLint dan Prettier check pada seluruh JavaScript yang berubah serta file baru lulus.
- Delapan contoh JSON pada dokumen ini berhasil diparse.
- `git diff --check` lulus. Tidak ada pengujian HTTP dengan database nyata,
  pengukuran performa hosting, atau klaim regresi end-to-end pada seluruh workflow lama.

## Daftar perubahan file

File baru:

| File (relatif terhadap server)                                   | Tujuan                                                                            |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `src/shared/utils/history-query.js`                              | Aturan query yang dipakai ketiga endpoint: Zod, batas WIB, pencarian, pagination. |
| `src/modules/box/service/box-history.service.js`                 | Scope lokasi PIC, dua halaman independen, mapping dan batch count.                |
| `src/modules/driver-trip/service/driver-trip-history.service.js` | Mapping trip standard milik driver/kenek, count historis dan proof.               |
| `src/modules/courier/courier-history.service.js`                 | Mapping satu row per aktivitas courier bag dan proof.                             |
| `src/modules/delivery-proof/delivery-proof.helper.js`            | Pencocokan konservatif proof dengan aktivitas dan event tracking.                 |
| `test/operational-history.test.js`                               | Pengujian terisolasi pada model, service, middleware, route, dan SQL generation.  |
| `docs/operational-history-api.md`                                | Kontrak API dan panduan integrasi ini.                                            |

File existing yang diubah:

| File                                                            | Tujuan                                                                        |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `src/modules/box/box.route.js`                                  | Route GET history dengan authentication, role PIC dan query validation.       |
| `src/modules/box/box.controller.js`                             | Handler response standar history box.                                         |
| `src/modules/box/box.validation.js`                             | Query history box dengan pagination independen.                               |
| `src/modules/box/box.repository.js`                             | Query completed box terfilter, terurut, dipaginasi.                           |
| `src/modules/box/box.helper.js`                                 | Tambahan additive lokasi asal pada mapBox.                                    |
| `src/modules/box/box.service.js`                                | Export history service.                                                       |
| `src/modules/box/service/box-query.service.js`                  | Akses detail completed incoming box sesuai tujuan box.                        |
| `src/modules/driver-trip/driver-trip.route.js`                  | Route GET history untuk driver.                                               |
| `src/modules/driver-trip/driver-trip.controller.js`             | Handler response standar history trip.                                        |
| `src/modules/driver-trip/driver-trip.validation.js`             | Query history dengan type standard.                                           |
| `src/modules/driver-trip/driver-trip.repository.js`             | Query standard completed trip untuk driver atau kenek.                        |
| `src/modules/driver-trip/driver-trip.service.js`                | Export history service.                                                       |
| `src/modules/courier/courier.route.js`                          | Route GET history untuk courier.                                              |
| `src/modules/courier/courier.controller.js`                     | Handler response standar history antar.                                       |
| `src/modules/courier/courier.validation.js`                     | Query history courier.                                                        |
| `src/modules/courier/courier.service.js`                        | Export history service.                                                       |
| `src/modules/courier-bag/courier-bag.repository.js`             | Count dan pagination aktivitas delivered sebelum detail/items halaman dimuat. |
| `src/modules/delivery-proof/delivery-proof.repository.js`       | Query batch kandidat proof sesuai shipment, pengunggah dan detik aktivitas.   |
| `src/modules/shipment-tracking/shipment-tracking.repository.js` | Query batch event pembanding untuk identifikasi proof.                        |

`box-shipment.repository.js` dipakai ulang tanpa perubahan. Frontend, model, migration,
dependency, secrets, dan guideline milik pengguna tidak diubah.

Rekomendasi conventional commit:

```text
feat(history): add box, standard trip, and courier history endpoints
```
