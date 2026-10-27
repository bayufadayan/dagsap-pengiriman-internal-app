# Upload manual Super Admin

`POST /api/admin/files` menerima satu file bebas ekstensi, maksimal 10 MiB
(10 × 1024 × 1024 byte). Endpoint ini memakai autentikasi dan guard Super Admin
existing. Tidak ada perubahan kontrak `/api/uploads` atau `/api/admin/images`:
upload operasional tetap JPG/PNG/WEBP, 5 MiB per gambar, maksimal 10 gambar.

## Request

Kirim `multipart/form-data` dengan field:

- `file`: satu file, wajib.
- `reason`: catatan audit opsional, 10 sampai 1000 karakter jika diisi.

`source_type`, `source_row_id`, dan identitas uploader tidak boleh dikirim klien.
Backend menetapkan `source_type = manual`, `source_row_id = null`, dan uploader
dari akun yang sedang login. Metadata memakai tabel `image_management` existing;
tidak ada tabel atau migration baru.

## Response 201

```json
{
  "success": true,
  "data": {
    "image_management_id": 101,
    "source_type": "manual",
    "source_row_id": null,
    "image_url": "https://storage.example/view/manual-UUID.bin?token=TOKEN",
    "file_name": "manual-UUID.bin",
    "mime_type": "application/octet-stream",
    "file_size": 1024
  }
}
```

Nama asal tidak dipakai sebagai path penyimpanan. Nama dibuat sebagai
`manual-UUID.ext`. Signature PNG, JPEG, WEBP, dan GIF mempertahankan ekstensi
gambar; file lainnya tetap diterima dan disimpan sebagai `.bin` dengan MIME
`application/octet-stream`, tanpa mengubah byte file. MIME yang diklaim klien
saja tidak cukup untuk mendapatkan ekstensi gambar. Pemeriksaan signature ini
bukan antivirus atau jaminan bahwa keseluruhan gambar valid.

Error: 401 tanpa login, 403 bukan Super Admin, 400 form/file tidak valid,
413 file melebihi 10 MiB, 502 kegagalan atau respons penyimpanan tidak valid,
500 konfigurasi atau transaksi metadata/audit gagal.

## Galeri Foto

Tombol **Upload Manual** membuka modal terpisah dari upload gambar operasional.
Setelah berhasil, modal tetap terbuka agar URL dapat disalin; daftar galeri
dimuat ulang. Jika clipboard diblokir, URL read-only tetap dapat dipilih dan
disalin manual. Filter Jenis menyediakan Manual. Detail file non-gambar
menampilkan tautan Buka file, bukan elemen pratinjau gambar yang rusak.

## Batas penyimpanan eksternal

Pengiriman memakai `SDEE_UPLOAD_URL`, `SDEE_VIEW_URL`, dan `SDEE_VIEW_TOKEN`
existing. Kode penerima SDEE tidak tersedia dalam repository ini. Server SDEE
dan reverse proxy harus menerima file 10 MiB beserta overhead multipart dan
ekstensi `.bin`/gambar, mempertahankan ekstensi aman, tidak mengeksekusi unggahan,
serta menyajikan file biner sebagai attachment/octet-stream dengan `nosniff`.
Menyimpan dengan nama `.bin` bukan pengganti konfigurasi penyimpanan yang aman.

Metadata dan audit memakai transaksi yang sama, tetapi upload SDEE berada di
luar transaksi database. Kegagalan database setelah transfer dapat meninggalkan
file remote tanpa metadata. Tidak ada penghapusan otomatis ke SDEE.

## Verifikasi lokal tanpa upload nyata

```bash
node --test test/manual-upload.test.js
```

Tes HTTP memakai router/multipart nyata dengan storage, database, dan identitas
uji yang di-mock, tanpa file atau row production. UI fixture:
`/test/updates-ui.html?frame=1&as=super_admin&screen=gallery&empty=1`.
Tambahkan `upload_error=1` untuk simulasi storage gagal. Mutasi fixture hanya
berlaku di memory, bukan bukti integrasi SDEE atau database live.
