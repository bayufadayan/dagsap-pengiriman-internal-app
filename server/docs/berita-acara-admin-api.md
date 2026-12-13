# API Pengaturan Berita Acara

Semua route memakai prefix `/api/berita-acara`, token Bearer dan role SPID `super_admin`. Response sukses mengikuti format `{ success, message, data }`; daftar mengembalikan array pada `data`.

| Method | Route | Fungsi |
| --- | --- | --- |
| GET, POST | `/user-roles` | Daftar dan tambah role BA |
| PUT | `/user-roles/:userId` | Ganti seluruh role BA untuk satu user; array kosong menghapus semua role |
| DELETE | `/user-roles/:id` | Hapus role BA |
| GET, POST | `/types` | Daftar dan buat tipe |
| GET, PATCH | `/types/:id` | Detail dan ubah tipe |
| GET | `/flows?type_id=:id` | Daftar flow; filter type opsional |
| POST | `/flows` | Buat flow dan tahap |
| GET, PATCH | `/flows/:id` | Detail dan ubah flow |
| POST | `/flows/:id/set-default` | Pilih flow default untuk tipe |
| GET | `/mappings?flow_id=:id` | Daftar mapping; filter flow opsional |
| POST | `/mappings` | Buat mapping dan PIC |
| GET, PATCH | `/mappings/:id` | Detail dan ubah mapping |
| POST | `/mappings/:id/set-default` | Pilih mapping default untuk flow |

Contoh request:

`POST /user-roles`

```json
{ "user_id": "id_adul", "role": "verificator" }
```

`PUT /user-roles/:userId`

```json
{ "roles": ["creator", "verificator"], "expected_roles": [] }
```

`expected_roles` berisi role yang terakhir dibaca. API mengembalikan 409 jika role telah berubah.

`POST /types`

```json
{
  "code": "BA_FAT",
  "name": "Berita Acara FAT",
  "template_url": "https://example.com/ba-fat.docx",
  "fields": [{ "key": "customer_name", "label": "Customer", "type": "string", "required": true }],
  "status": "draft"
}
```

`POST /flows`

```json
{
  "ba_type_id": 1,
  "name": "Flow FAT",
  "steps": [{ "sequence": 1, "label": "Verifikasi", "role": "verificator" }]
}
```

`POST /mappings`

```json
{
  "ba_approval_flow_id": 1,
  "name": "Mapping FAT",
  "steps": [{ "ba_approval_flow_step_id": 1, "user_id": "id_adul" }]
}
```

Untuk menyiapkan default, buat type, flow dan mapping; lalu panggil `set-default` pada mapping dan sesudah itu pada flow. Aksi tersebut sekaligus mengaktifkan mapping atau flow yang dipilih. Mapping harus mencakup setiap step dan setiap PIC harus aktif serta memiliki role BA yang sesuai. Versi mapping ditentukan backend.

Pada PATCH, kirim hanya field yang diubah. Pengiriman `steps` mengganti seluruh step; flow yang sudah punya mapping dan mapping yang sudah digunakan record tidak dapat mengganti step. Role yang masih digunakan mapping tidak bisa dihapus. Type, flow, dan mapping memiliki status `draft`, `active`, atau `inactive`; default tidak bisa langsung dinonaktifkan.

Field template menerima tipe `string`, `number`, `date`, atau `textarea`. Key `ba_number` disediakan sistem dan tidak boleh didaftarkan sebagai field input.
