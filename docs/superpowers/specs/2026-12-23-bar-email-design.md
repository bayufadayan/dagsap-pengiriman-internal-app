# Email Laporan Audit BAR

## Tujuan

Auditor dapat mengirim isi laporan BAR yang sudah selesai melalui email dan melihat riwayat pengirimannya. Pengujian awal menggunakan Mailtrap Sandbox melalui SMTP yang sudah digunakan SPID.

## Alur

1. Pada detail laporan berstatus `COMPLETED`, auditor pembuat dan PIC Auditor dapat membuka modal **Kirim Email**. PIC Section belum memiliki akses.
2. Pengirim memilih satu atau beberapa user SPID dan dapat menambahkan alamat email manual. Alamat yang sama digabungkan.
3. Subject dan body terisi dari laporan, termasuk identitas, hasil audit, rekomendasi, tanggapan PIC, dan final review. Keduanya dapat diedit sebelum dikirim. Label tanggapan menampilkan nama PIC dari user yang mengirim tanggapan.
4. Backend memeriksa akses dan data, menyimpan satu riwayat pengiriman, lalu mengirim melalui SMTP. Status diperbarui sesuai hasil SMTP.
5. Pengirim dapat melihat riwayat email pada detail laporan, termasuk isi final yang disimpan. Pengiriman ulang membuat record baru.

## Contoh body

```text
Yth. Bapak/Ibu,

Berikut kami sampaikan hasil audit Cabang Bogor.

Laporan Audit Cabang & Depo
Auditor: Bayu
Cabang/Depo: Bogor
Periode: 11–13 Desember 2026
Tipe Audit: Audit Rutin

1. Kas Operasional
Laporan: Terdapat selisih kas Rp100.000.
Rekomendasi: Lakukan pengecekan bukti transaksi.
Tanggapan PIC (Andre): Selisih sudah diperiksa.

2. Persediaan Barang
Laporan: Terdapat selisih stok.
Rekomendasi: Lakukan penghitungan stok ulang.
Tanggapan PIC (Rina): Akan dilakukan pengecekan.

Final Review
Radit: Tindak lanjut sudah sesuai.

Terima kasih.
Bayu
```

Jika satu tanggapan berlaku untuk beberapa section, nama dan tanggapan yang sama ditampilkan pada setiap section terkait.

## Struktur data

Tabel baru `bar_record_email` menyimpan

| Kolom | Tipe |
|---|---|
| id | INT, PK |
| record_id | INT, FK ke bar_record |
| sender_id | VARCHAR(21), FK ke users |
| recipients | JSON, daftar alamat email |
| subject | VARCHAR(255) |
| body_html | TEXT MEDIUM |
| status | ENUM PENDING, SENT, FAILED |
| sent_at | DATETIME, nullable |
| created_at, updated_at | DATETIME |

Simpan subject, penerima, dan body persis seperti versi final yang telah divalidasi. `SENT` berarti SMTP menerima pengiriman. Status ini tidak memastikan email sudah masuk ke inbox penerima.

## Pendekatan

Gunakan utility Nodemailer `sendMail` yang sudah tersedia dan konfigurasi SMTP dari environment. Mailtrap Sandbox menangkap email untuk pengujian. SMTP produksi dapat diatur melalui environment saat siap.

Isi email diedit melalui textarea. Backend memvalidasi alamat dan batas ukuran, lalu mengubah teks menjadi HTML dengan baris baru yang dipertahankan. HTML hasilnya disimpan dan dikirim. Riwayat hanya dapat dibaca oleh pengguna yang berhak mengakses laporan lengkap.

Pengiriman langsung dipilih untuk versi awal. Antrean dan pengiriman ulang otomatis dapat dipertimbangkan jika volume meningkat. Kegagalan SMTP tercatat sebagai `FAILED` dan pengguna dapat mencoba lagi.

## Batasan

- Lampiran file dan PDF tidak otomatis disertakan dalam email.
- Email dikirim setelah pengguna menekan tombol kirim.
- Email hanya tersedia untuk laporan selesai.
