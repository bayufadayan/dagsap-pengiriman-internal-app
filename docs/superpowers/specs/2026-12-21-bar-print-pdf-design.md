# Print dan Download PDF BAR

## Tujuan

Menghasilkan laporan audit A4 portrait dari data BAR dengan susunan mengikuti contoh PDF yang diberikan. Print dan download memakai dokumen yang sama. Lampiran asli tetap di SDEE dan hanya dicantumkan sebagai referensi pada halaman akhir.

## Susunan laporan

1. Header berisi logo yang tersedia dan judul Laporan Audit Cabang & Depo.
2. Identitas auditor, cabang/depo, periode kunjungan, dan tujuan/type audit.
3. Section berurutan dengan laporan dan rekomendasi.
4. Tanggapan pihak terkait dikelompokkan berdasarkan response yang sudah dikirim, dengan nama PIC dan section terkait.
5. Final review, tanggal penyelesaian, nama dan tanda tangan auditor bila tersedia.
6. Daftar lampiran pada halaman baru bila ada, dikelompokkan per section. Nama file pada PDF digital membuka detail BAR dengan referensi lampiran yang memerlukan login.

## Pendekatan

Gunakan `@react-pdf/renderer` yang sudah dipakai pada shipment. Satu dokumen menghasilkan blob untuk print dan download, dengan halaman bertambah mengikuti isi. HTML print terpisah dapat membuat hasil berbeda. Pembuatan PDF di server menambah layanan dan tidak diperlukan untuk kebutuhan saat ini.

## Usulan keputusan untuk ditinjau

- Tombol aktif saat COMPLETED dan hanya bagi user yang sudah boleh membaca seluruh laporan. PIC dengan akses sebagian tetap memakai detail sesuai izinnya.
- Simpan URL tanda tangan auditor saat final submit jika tersedia agar perubahan profil tidak mengubah laporan lama. Laporan lama atau auditor tanpa tanda tangan menampilkan nama dan ruang tanda tangan.
- Header memakai aset logo proyek yang tersedia. Nama badan hukum dapat disesuaikan setelah format resmi diberikan.

## Batasan

- Lampiran PDF, JPG, Word, dan Excel tidak dikonversi atau digabung ke laporan.
- Tautan tidak mengandung token SDEE. Akses tetap melalui autentikasi BAR.
- Email dan perubahan alur audit berada di luar pekerjaan ini.
