# API Type untuk Creator Berita Acara

Kedua endpoint memerlukan autentikasi dan role BA `creator`. Hanya Type dengan status aktif yang tersedia.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/berita-acara/records/available-types` | Daftar ID, kode, nama, dan kesiapan Type. |
| GET | `/berita-acara/records/available-types/:id` | Detail Type, URL template, fields, dan kesiapan Type. |

Setiap Type memiliki `is_ready` dan `reason`. Type siap jika Flow default aktif serta Mapping PIC default aktif, lengkap, dan valid. Jika belum siap, `reason` menjelaskan penyebabnya. Kesiapan ini harus diperiksa kembali saat record dibuat karena pengaturan dapat berubah.
