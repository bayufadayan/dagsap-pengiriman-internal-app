# API daftar Berita Acara

Semua endpoint memerlukan autentikasi. Data dibatasi berdasarkan user dan role BA yang dimiliki.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/berita-acara/records?view=mine` | BA yang dibuat oleh user dengan role Creator. |
| GET | `/berita-acara/records?view=verification` | Step verifikasi yang ditugaskan kepada user dengan role Verificator, untuk status pending, approved, atau rejected. |

Untuk verifikasi, assignment dicocokkan dengan mapping dan step dari record. Step pending hanya ditampilkan ketika record masih berstatus pending. Detail dokumen, pembuatan record, dan tindakan verifikasi belum tersedia di endpoint ini.
