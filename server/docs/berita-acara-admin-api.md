# API Pengaturan Berita Acara

Semua route memakai prefix `/api/berita-acara`, token Bearer dan role SPID `super_admin`. Response sukses mengikuti format `{ success, message, data }`; daftar mengembalikan array pada `data`.

| Method | Route | Fungsi |
| --- | --- | --- |
| GET, POST | `/user-roles` | Daftar dan tambah role BA |
| PUT | `/user-roles/:userId` | Ganti seluruh role BA untuk satu user; array kosong menghapus semua role |
| DELETE | `/user-roles/:id` | Hapus role BA |
| GET, POST | `/types` | Daftar dan buat tipe |
| POST | `/types/template` | Upload template DOCX ke SDEE dan galeri file |
| GET, PATCH | `/types/:id` | Detail dan ubah tipe |
| GET | `/flows?type_id=:id` | Daftar flow beserta steps berurutan; filter type opsional |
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

`POST /types/template` memakai `multipart/form-data` dengan satu field `file` berformat DOCX (maksimal 10 MB). Response berisi `image_management_id` dan `image_url`; gunakan ID tersebut pada `POST /types` atau `PATCH /types/:id` agar file tertaut ke Type. `source_type` akan tercatat sebagai `ba_template`.

`POST /types`

```json
{
  "code": "BA_FAT",
  "number_prefix": "BA/PT.DEE/RFPJ/",
  "name": "Berita Acara FAT",
  "is_document_template": true,
  "image_management_id": 1,
  "fields": [
    { "key": "customer_name", "label": "Customer", "type": "string", "required": true },
    { "key": "decision", "label": "Keputusan", "type": "select", "required": true, "options": ["Setuju", "Tolak"] }
  ],
  "status": "draft"
}
```

`POST /flows`

```json
{
  "ba_type_id": 1,
  "name": "Flow FAT",
  "steps": [{ "sequence": 1, "label": "Verifikasi", "role": "verificator", "position": "Manager Finance" }]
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

Flow baru otomatis menjadi default jika type belum memiliki flow default. Flow default baru harus berstatus draft sampai mapping default aktif dan lengkap. Flow lain dapat dibuat dengan status `draft`, `active`, atau `inactive`. Setelah mapping default ditetapkan dan lengkap, flow default menjadi aktif. Default flow juga dapat dipindahkan melalui `set-default`; flow tanpa mapping default aktif tetap draft. Mapping harus mencakup setiap step dan setiap PIC harus aktif serta memiliki role BA yang sesuai. Versi mapping ditentukan backend.

Mapping hanya menetapkan PIC untuk step Verifikator. Step Creator otomatis memakai user yang sedang login saat BA dibuat. `position` pada step flow bersifat opsional dan muncul di bawah nama penandatangan pada dokumen BA. Posisi boleh diubah setelah mapping dibuat selama belum ada BA yang memakai flow tersebut. Posisi flow terkunci setelah BA dibuat agar dokumen lama tetap konsisten.

Untuk Type formulir, kirim `is_document_template: false` tanpa `image_management_id`. Untuk Type dokumen, kirim `is_document_template: true` dan ID hasil upload. API menyimpan `template_path` dan membentuk `template_url` dari konfigurasi SDEE.

Pada PATCH, kirim hanya field yang diubah. Untuk mengganti template Type, upload DOCX baru lalu kirim `image_management_id`. Semua BA membaca template Type terbaru. File lama dihapus dari SDEE setelah perubahan tersimpan jika path tidak dipakai Type lain. Jika penghapusan gagal, respons menyertakan `cleanup_warning` dan penyimpanan Type berikutnya mencoba lagi.

Pengiriman `steps` mengganti seluruh step; flow yang sudah punya mapping dan mapping yang sudah digunakan record tidak dapat mengganti step. Role yang masih digunakan mapping tidak bisa dihapus. Type, flow, dan mapping memiliki status `draft`, `active`, atau `inactive`; default tidak bisa langsung dinonaktifkan.

Field template menerima tipe `string`, `number`, `date`, `select`, atau `textarea`. Field `select` wajib menyertakan array `options` berisi nilai unik. Key `ba_number` disediakan sistem dan tidak boleh didaftarkan sebagai field input.
