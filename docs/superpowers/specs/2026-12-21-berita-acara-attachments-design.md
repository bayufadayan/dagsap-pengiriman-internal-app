# Lampiran Berita Acara

## Tujuan

Creator dapat menyertakan gambar dan file PDF saat mengajukan Berita Acara. Dokumen utama dari template Word tetap seperti sekarang. Lampiran dirender sebagai halaman setelah dokumen utama agar creator dan verifikator melihat hasil yang sama, termasuk saat mengunduh PDF.

## Yang diputuskan

- Lampiran dipilih saat membuat BA dan baru diunggah ketika tombol **Ajukan** ditekan.
- Jenis sumber yang diterima di halaman BA adalah gambar JPG/JPEG, PNG, WEBP, dan PDF.
- Gambar dikompres sebelum dikirim. PDF dirender menjadi gambar per halaman, lalu hasilnya dikompres.
- File PDF asli tidak disimpan. Hanya gambar hasil konversi PDF yang dikirim ke SDEE/NAS dan dicatat di Image Management.
- Hasil akhir menempatkan dokumen Word terlebih dahulu, kemudian satu halaman untuk setiap gambar atau halaman PDF. Gambar dipaskan ke halaman A4 dengan rasio aslinya tetap terjaga.
- Lampiran ditampilkan di halaman detail untuk creator dan verifikator yang sudah berhak melihat BA. Unduh PDF mengikuti urutan yang sama.
- Rekomendasi batas operasional adalah maksimal 50 MB total setelah kompresi per pengajuan, maksimal 5 MB per halaman gambar, dan batas pengaman 100 halaman hasil render. UI tidak membatasi jumlah file yang dapat dipilih, tetapi menampilkan validasi jika hasil konversi melewati batas ini.
- Urutan daftar lampiran di halaman create menjadi urutan halaman setelah dokumen utama. Creator dapat menghapus lampiran sebelum mengajukan.

## Pendekatan yang dipertimbangkan

1. **Ubah gambar dan halaman PDF menjadi gambar lebih dahulu, lalu tambahkan sebagai halaman setelah Word.** Ini cocok dengan permintaan agar PDF asli tidak tersimpan dan dapat memakai Image Management/SDEE yang ada. Kekurangannya, teks lampiran tidak bisa dicari atau disalin sebagai teks.
2. **Simpan PDF asli dan gabungkan saat menampilkan atau mencetak.** Ini mempertahankan teks PDF, tetapi bertentangan dengan keputusan untuk tidak menyimpan PDF asli dan menambah kebutuhan viewer/merger PDF.
3. **Masukkan lampiran ke dalam file Word.** Ini dapat mengubah struktur/template Word dan membutuhkan pengolahan DOCX yang lebih kompleks.

Pendekatan pertama dipilih karena sesuai keputusan penyimpanan dan menjaga template Word tidak berubah.

## Cakupan

### Halaman create

- Tambahkan area lampiran untuk gambar dan PDF.
- Tampilkan nama file dan jumlah halaman yang akan ditambahkan, serta tindakan untuk menghapus item sebelum submit.
- Kompres gambar menggunakan dependency `browser-image-compression` yang sudah ada.
- Tambahkan `pdfjs-dist` untuk merender PDF di browser. Proses halaman satu per satu untuk menekan pemakaian memori, menghasilkan gambar dengan resolusi yang cukup untuk dicetak, lalu kompres hasilnya.
- Preview menunjukkan dokumen Word dan halaman lampiran dalam urutan yang sama dengan daftar lampiran. Pemilihan lampiran tidak mengunggah file ke server.
- Saat Ajukan, kirim data BA dan gambar hasil kompresi/rasterisasi dalam satu request `multipart/form-data`.
- Jika validasi atau pengajuan gagal, pertahankan data form dan daftar lampiran agar creator dapat mencoba lagi.

### Backend dan penyimpanan

- Pertahankan endpoint create BA yang ada dan ubah request-nya agar menerima payload data BA beserta gambar lampiran hasil proses browser.
- Server hanya menerima format gambar turunan yang diizinkan, memvalidasi tipe dan ukuran, serta tidak menerima PDF asli untuk disimpan.
- Tipe lampiran BA hanya diterima lewat endpoint create BA. Jangan membuka `ba_attachment` sebagai source type upload bebas pada endpoint upload umum.
- Upload dilakukan ke SDEE/NAS yang sama dengan alur upload yang sudah ada. Catat setiap halaman di Image Management menggunakan `source_type` khusus lampiran BA dan `source_row_id` dari record BA.
- Tidak perlu tabel baru. `ImageManagement` sudah memiliki kolom sumber, URL, nama file, tipe MIME, ukuran, dan urutan ID.
- Buat record, approval, dan relasi lampiran secara transaksional. Jika upload NAS atau penyimpanan database gagal, pengajuan gagal dan file NAS yang sudah diunggah dibersihkan sejauh endpoint hapus SDEE berhasil.
- Detail BA mengembalikan lampiran aktif yang terhubung ke record, diurutkan menurut urutan upload.
- Hak akses tetap mengikuti pemeriksaan detail BA yang ada. Lampiran tidak boleh dibaca melalui endpoint umum tanpa akses ke record.
- Endpoint hapus upload umum tidak boleh menghapus lampiran yang sudah terhubung ke record BA.

### Detail dan unduh PDF

- Halaman detail menampilkan halaman lampiran sesudah preview Word.
- Setiap gambar/halaman PDF menggunakan satu halaman A4, proporsional, tanpa crop. Gambar portrait dan landscape sama-sama muat dalam halaman.
- Cetak/unduh PDF menyertakan seluruh halaman Word dan lampiran dalam urutan yang ditampilkan.
- Dokumen tanpa lampiran tetap bekerja sama seperti sekarang.

## Batasan dan hal yang tidak termasuk

- Tidak menyunting atau menghapus lampiran setelah BA diajukan.
- Tidak mempertahankan teks yang bisa dipilih atau dicari di PDF sumber karena file PDF dirasterisasi.
- Tidak mengubah template Word, alur approval, atau status BA.
- Tidak menerima video, spreadsheet, Word, maupun format lampiran lain.
- Batas 50 MB total dan 100 halaman merupakan pengaman teknis per pengajuan, bukan batas jumlah file di UI.

## Kegagalan dan keamanan

- Tampilkan alasan yang mudah dipahami untuk tipe file, ukuran per halaman, total ukuran, batas halaman, PDF rusak, atau PDF yang tidak dapat dirender.
- Jangan membuat BA yang terlihat berhasil bila ada lampiran yang gagal disimpan. Kegagalan menghapus file NAS yang sudah terunggah harus dicatat untuk tindak lanjut, karena NAS dan database tidak berbagi transaksi.
- Validasi ulang signature konten gambar, ukuran file, dan jumlah halaman gambar turunan di server. Jangan mempercayai nama ekstensi atau MIME dari browser saja.
- Lepaskan object URL dan canvas yang digunakan preview/rasterisasi ketika item dihapus, halaman ditinggalkan, atau pengajuan selesai.

## Pengujian yang diperlukan

- Gambar valid dikompres, dipreview, dikirim, dan tampil lagi di detail.
- PDF multi-halaman menghasilkan satu lampiran per halaman dengan urutan yang benar, dan PDF asli tidak sampai ke server.
- Orientasi portrait/landscape tetap utuh dan halaman hasil print tidak terpotong.
- Batas 5 MB per halaman, 50 MB total, dan 100 halaman ditolak dengan pesan yang jelas.
- PDF rusak, file bukan gambar/PDF, respons SDEE gagal, dan transaksi database gagal tidak meninggalkan record BA yang sukses tanpa lampirannya.
- Hak akses detail memastikan hanya creator dan verifikator yang berhak melihat lampiran.
- BA tanpa lampiran tetap dapat diajukan dan dicetak.

## Yang diserahkan kepada implementasi

- Tentukan resolusi rasterisasi/kompresi yang menjaga keterbacaan dan masih memenuhi batas ukuran, lalu verifikasi dengan PDF multi-halaman dan gambar hasil scan.
- Pilih detail request multipart dan penanganan validasi yang paling sesuai dengan pola route BA yang ada.
- Ikuti style komponen, API, test, dan Bruno yang sudah dipakai di repo.
