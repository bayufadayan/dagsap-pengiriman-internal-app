# Target dan masa tampil pengumuman

## Tujuan

Pengumuman dapat ditujukan ke lokasi tertentu dan modal otomatis dapat berhenti pada waktu yang ditentukan atau dihentikan admin. Halaman Pembaruan SPID tetap menjadi tempat membaca pengumuman sesuai kewenangan user.

## Target penerima

- Admin memilih satu atau beberapa lokasi melalui checklist, atau memilih semua lokasi.
- User harus memenuhi target role dan lokasi. Lokasi dicocokkan dengan `default_location_id` user.
- User dengan `default_location_id` null tidak menerima pengumuman, termasuk pengumuman untuk semua lokasi.
- Pengumuman lama tanpa pengaturan lokasi dianggap untuk semua lokasi, dengan ketentuan lokasi user tetap tidak boleh null.
- Daftar dan detail `/updates` hanya menampilkan pengumuman yang sudah terbit dan sesuai target user.

## Modal otomatis

1. Pilih satu pengumuman terbaru yang sudah terbit dan sesuai role serta lokasi user, berdasarkan waktu publikasi seperti saat ini.
2. Periksa apakah masa tampil modalnya belum habis dan admin belum menghentikannya. Jika salah satu tidak terpenuhi, tidak ada modal yang tampil; jangan mencari pengumuman sebelumnya.
3. Jika masih aktif, frontend memeriksa status dibaca seperti saat ini. Jika sudah dibaca, tidak ada modal yang tampil; jika belum, tampilkan modal.

Waktu akhir bersifat opsional. Jika kosong, modal tetap aktif sampai admin menghentikannya. Setelah waktu akhir atau tindakan berhenti, pengumuman tetap dapat dibaca di `/updates` oleh user yang memenuhi target. Tombol **Saya mengerti** tetap menyimpan status dibaca di browser seperti sekarang.

Pengecekan tetap dilakukan saat aplikasi memuat pengumuman, tanpa pengecekan berkala. Modal yang sudah terbuka tidak perlu menutup sendiri ketika waktu akhirnya tiba.

## Pengelolaan admin

Sediakan pilihan target lokasi, waktu akhir modal dalam WIB yang opsional, serta tombol **Berhenti tampilkan** untuk menghentikan modal bagi semua penerima. Pertahankan waktu mulai publikasi yang sudah ada. Waktu akhir, jika diisi, harus setelah waktu mulai publikasi.

## Pendekatan

- **Dipilih: cek status modal di backend.** Backend memilih pengumuman terbaru yang sesuai user terlebih dahulu, lalu memeriksa waktu akhir dan status berhenti. Frontend tetap memeriksa status dibaca di browser. Aturan target dan waktu berada dekat dengan logika publikasi yang sudah ada.
- **Alternatif: cek status modal di frontend.** Backend mengirim pengumuman terbaru beserta batas waktu dan statusnya, kemudian frontend mengecek kelayakan modal. Ini mungkin, tetapi membagi aturan tampil antara backend dan frontend.

Penyimpanan dan bentuk perubahan mengikuti pola aplikasi yang sudah ada; tidak perlu menambah antrean atau sistem notifikasi baru.

## Pemeriksaan utama

Pastikan pemilihan beberapa lokasi, role dan lokasi yang tidak cocok, lokasi null, pengumuman lama, waktu akhir kosong dan terlewati, penghentian oleh admin, serta status dibaca bekerja sesuai aturan. Uji juga bahwa pengumuman A tidak muncul ketika pengumuman B yang lebih baru untuk user tersebut sudah dibaca, berakhir, atau dihentikan, dan bahwa B tetap tersedia di `/updates` selama user memenuhi targetnya.
