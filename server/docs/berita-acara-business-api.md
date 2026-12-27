# Business flow Berita Acara

Semua endpoint memerlukan token user yang memiliki role BA sesuai tindakan. Backend membuat nomor BA saat diajukan dengan format `YY#####`, misalnya `2600001`. Urutan dimulai lagi dari `00001` pada tahun baru. Step pertama harus Creator, diikuti step Verificator. Saat diajukan, user yang login menjadi Creator; step Creator otomatis disetujui dan step Verificator pertama menjadi pending. Flow yang hanya memiliki Creator langsung selesai.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/berita-acara/records/available-types/:id` | Detail Type dan urutan approval untuk preview dokumen. |
| POST | `/berita-acara/records` | Creator mengajukan BA. |
| GET | `/berita-acara/records/:id` | Detail BA dan step untuk Creator atau PIC yang sudah mendapat giliran. |
| POST | `/berita-acara/approvals/:id/approve` | PIC menyetujui step pending. |
| POST | `/berita-acara/approvals/:id/reject` | PIC menolak step pending, semua step setelahnya otomatis ditolak, dan BA langsung ditolak. |

Contoh request ajukan:

```json
{
  "ba_type_id": 1,
  "field_values": { "customer_name": "PT Contoh" }
}
```

Key dan tipe `field_values` harus sesuai fields Type; key wajib harus diisi. `ba_number` lama yang mungkin masih dikirim client diterima untuk kompatibilitas, tetapi diabaikan dan selalu dibuat backend. Backend memilih Flow dan Mapping default yang aktif dan menyimpan relasinya pada record. Approval diproses berurutan; step berikutnya menjadi pending, atau BA menjadi approved ketika step terakhir disetujui.

Daftar `view=mine` menyertakan `pending_verificator` jika ada step Verificator yang sedang menunggu proses.

Detail Type mengembalikan `approval_steps` berurutan. Nama Creator berasal dari user login, sedangkan nama Verifikator berasal dari PIC pada Mapping default. Setiap step juga mengembalikan `label` dan `position` untuk preview tanda tangan. Respons ini juga mengembalikan `next_ba_number` sebagai kandidat nomor berikutnya. Kandidat belum dipesan dan bisa berubah saat pengajuan jika user lain lebih dulu mendapat nomor tersebut.

```json
{
  "next_ba_number": "2600124",
  "approval_steps": [
    { "role": "creator", "label": "Dibuat", "position": "Auditor", "name": "Bayu" },
    { "role": "verificator", "label": "Diketahui", "position": "Manager", "name": "Andre" }
  ]
}
```
