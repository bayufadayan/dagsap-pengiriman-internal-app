# Business flow Berita Acara

Semua endpoint memerlukan token user yang memiliki role BA sesuai tindakan. Nomor BA diisi Creator dan harus unik. Step pertama harus Creator, diikuti step Verificator. Saat diajukan, user yang login menjadi Creator; step Creator otomatis disetujui dan step Verificator pertama menjadi pending. Flow yang hanya memiliki Creator langsung selesai.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/berita-acara/records` | Creator mengajukan BA. |
| GET | `/berita-acara/records/:id` | Detail BA dan step untuk Creator atau PIC yang sudah mendapat giliran. |
| POST | `/berita-acara/approvals/:id/approve` | PIC menyetujui step pending. |
| POST | `/berita-acara/approvals/:id/reject` | PIC menolak step pending dan BA langsung ditolak. |

Contoh request ajukan:

```json
{
  "ba_type_id": 1,
  "ba_number": "BA/2026/001",
  "field_values": { "customer_name": "PT Contoh" }
}
```

Key dan tipe `field_values` harus sesuai fields Type; key wajib harus diisi. `ba_number` dikirim terpisah. Backend memilih Flow dan Mapping default yang aktif dan menyimpan relasinya pada record. Approval diproses berurutan; step berikutnya menjadi pending, atau BA menjadi approved ketika step terakhir disetujui.
