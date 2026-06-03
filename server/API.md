# API Reference

Dokumen ini merangkum endpoint yang tersedia di backend ini, dikelompokkan berdasarkan scope dan fungsi. Kolom "Mirip" dipakai untuk menandai endpoint yang punya pola atau tujuan serupa agar lebih mudah dipahami saat memilih endpoint yang tepat.

## System

| Method | Endpoint | Scope  | Fungsi                                                         | Mirip                                             |
| ------ | -------- | ------ | -------------------------------------------------------------- | ------------------------------------------------- |
| GET    | `/`      | Public | Health check sederhana, mengembalikan pesan sambutan aplikasi. | -                                                 |
| GET    | `/ping`  | Public | Cek status server dan timestamp.                               | Sama-sama endpoint pengecekan status seperti `/`. |

## Authentication

| Method | Endpoint                    | Scope         | Fungsi                                                 | Mirip                                                               |
| ------ | --------------------------- | ------------- | ------------------------------------------------------ | ------------------------------------------------------------------- |
| POST   | `/api/auth/login`           | Public        | Login user dan set refresh token cookie.               | Satu family dengan `/api/auth/refresh`.                             |
| POST   | `/api/auth/refresh`         | Public        | Refresh access token menggunakan refresh token cookie. | Satu family dengan `/api/auth/login`.                               |
| POST   | `/api/auth/register`        | Admin only    | Membuat user baru.                                     | Mirip dengan administrasi user di `/api/users`.                     |
| POST   | `/api/auth/change-password` | Authenticated | Ubah password user yang sedang login.                  | Mirip dengan alur reset password, tapi untuk user yang sudah login. |
| POST   | `/api/auth/forgot-password` | Public        | Meminta instruksi reset password via email.            | Satu family dengan `/api/auth/reset-password`.                      |
| POST   | `/api/auth/reset-password`  | Public        | Reset password menggunakan token/instruksi reset.      | Satu family dengan `/api/auth/forgot-password`.                     |

## Dashboard

| Method | Endpoint               | Scope      | Fungsi                      | Mirip                                                             |
| ------ | ---------------------- | ---------- | --------------------------- | ----------------------------------------------------------------- |
| GET    | `/api/dashboard/admin` | Admin only | Ambil data dashboard admin. | Mirip dengan `/api/dashboard/user`, beda role dan agregasi data.  |
| GET    | `/api/dashboard/user`  | User only  | Ambil data dashboard user.  | Mirip dengan `/api/dashboard/admin`, beda role dan tampilan data. |

## Users & Profile

| Method | Endpoint                  | Scope         | Fungsi                                           | Mirip                                                                  |
| ------ | ------------------------- | ------------- | ------------------------------------------------ | ---------------------------------------------------------------------- |
| GET    | `/api/users/me`           | Authenticated | Ambil profil user yang sedang login.             | Mirip konsepnya dengan `/api/users/:id`, tapi untuk diri sendiri.      |
| PATCH  | `/api/users/me`           | Authenticated | Update profil user yang sedang login.            | Mirip konsepnya dengan `/api/users/:id`, tapi untuk diri sendiri.      |
| GET    | `/api/users/search?q=...` | Admin, User   | Pencarian user berdasarkan keyword.              | Mirip dengan `/api/locations/search` karena sama-sama search endpoint. |
| GET    | `/api/users/`             | Admin only    | Ambil daftar semua user, opsional filter `role`. | Mirip dengan pencarian user, tapi untuk listing terstruktur.           |
| GET    | `/api/users/:id`          | Admin only    | Ambil detail user berdasarkan ID.                | Mirip dengan `/api/users/me`, tapi untuk user tertentu.                |
| PATCH  | `/api/users/:id`          | Admin only    | Update data user/pegawai tertentu.               | Mirip dengan `/api/users/me`, tapi untuk admin mengubah user lain.     |
| DELETE | `/api/users/:id`          | Admin only    | Hapus data user/pegawai.                         | Satu keluarga dengan endpoint administrasi user lainnya.               |

## Shipments

| Method | Endpoint                           | Scope            | Fungsi                                                  | Mirip                                                                             |
| ------ | ---------------------------------- | ---------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| POST   | `/api/shipments/`                  | Admin, User      | Membuat resi/pengiriman baru, bisa upload gambar.       | Mirip dengan alur input data operasional shipment lainnya.                        |
| GET    | `/api/shipments/`                  | Admin only       | Ambil daftar semua shipment dengan filter query.        | Mirip dengan endpoint daftar lain seperti `/api/users/` dan `/api/drivers/tasks`. |
| GET    | `/api/shipments/my`                | User, Admin      | Ambil riwayat shipment milik user saat ini.             | Mirip dengan `/api/users/me` karena sama-sama scoped ke data milik sendiri.       |
| GET    | `/api/shipments/incoming`          | User, Admin      | Ambil daftar shipment yang akan/masuk ke user saat ini. | Mirip dengan `/api/shipments/my`, tapi fokus ke penerimaan.                       |
| GET    | `/api/shipments/driver/tasks`      | Driver, Admin    | Ambil daftar tugas driver terkait shipment.             | Duplikat fungsi dengan `/api/drivers/tasks`.                                      |
| GET    | `/api/shipments/:code`             | Public via route | Ambil detail shipment berdasarkan kode resi.            | Mirip dengan lookup detail, tetapi pakai kode bukan ID.                           |
| PATCH  | `/api/shipments/:id/assign-driver` | Admin only       | Menugaskan driver ke shipment.                          | Satu family dengan aksi operasional shipment lain yang mengubah status.           |
| PATCH  | `/api/shipments/:id/status`        | Driver, Admin    | Update status shipment.                                 | Mirip dengan `/api/shipments/:id/receive`, sama-sama mutasi status shipment.      |
| PATCH  | `/api/shipments/:id/receive`       | User, Admin      | Konfirmasi barang diterima.                             | Mirip dengan `/api/shipments/:id/status`, tapi khusus konfirmasi penerimaan.      |

## Drivers

| Method | Endpoint                                            | Scope         | Fungsi                              | Mirip                                                                        |
| ------ | --------------------------------------------------- | ------------- | ----------------------------------- | ---------------------------------------------------------------------------- |
| GET    | `/api/drivers/available`                            | Admin only    | Ambil daftar driver yang tersedia.  | Mirip dengan endpoint lookup/master data operasional.                        |
| POST   | `/api/drivers/scans/validate`                       | Driver only   | Validasi scan barang oleh driver.   | Satu keluarga dengan aksi konfirmasi driver di bawah.                        |
| GET    | `/api/drivers/tasks`                                | Driver, Admin | Ambil daftar tugas driver.          | Duplikat fungsi dengan `/api/shipments/driver/tasks`.                        |
| GET    | `/api/drivers/tasks/:assignmentId`                  | Driver, Admin | Ambil detail tugas driver tertentu. | Mirip dengan `/api/drivers/tasks`, tapi lebih granular.                      |
| POST   | `/api/drivers/tasks/:assignmentId/confirm-pickup`   | Driver only   | Konfirmasi pickup oleh driver.      | Satu family dengan confirm delivery dan report issue.                        |
| POST   | `/api/drivers/tasks/:assignmentId/confirm-delivery` | Driver only   | Konfirmasi delivery oleh driver.    | Satu family dengan confirm pickup dan report issue.                          |
| POST   | `/api/drivers/tasks/:assignmentId/report-issue`     | Driver only   | Laporkan masalah pada tugas driver. | Satu family dengan confirm pickup/delivery, karena sama-sama workflow tugas. |
| GET    | `/api/drivers/history`                              | Driver, Admin | Ambil riwayat tugas driver.         | Mirip dengan `/api/drivers/tasks`, tapi fokus ke histori.                    |
| GET    | `/api/drivers/profile`                              | Driver, Admin | Ambil profil driver.                | Mirip dengan `/api/users/me`, tapi scoped ke data driver.                    |

## Locations

| Method | Endpoint                      | Scope       | Fungsi                           | Mirip                                                              |
| ------ | ----------------------------- | ----------- | -------------------------------- | ------------------------------------------------------------------ |
| GET    | `/api/locations/search?q=...` | Admin, User | Cari lokasi berdasarkan keyword. | Mirip dengan `/api/users/search` karena sama-sama search endpoint. |

## Monitoring

| Method | Endpoint                    | Scope      | Fungsi                          | Mirip                                                                    |
| ------ | --------------------------- | ---------- | ------------------------------- | ------------------------------------------------------------------------ |
| GET    | `/api/monitoring/shipments` | Admin only | Ambil data monitoring shipment. | Mirip dengan `/api/shipments/` tetapi fokus ke monitoring/observability. |

## Catatan Similaritas

| Grup            | Endpoint                                                                                                                                                                                                           | Catatan                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| My data         | `/api/users/me`, `/api/shipments/my`, `/api/drivers/profile`                                                                                                                                                       | Sama-sama mengambil data yang scoped ke user yang sedang login, tetapi konteks datanya berbeda.           |
| Search          | `/api/users/search`, `/api/locations/search`                                                                                                                                                                       | Sama-sama endpoint pencarian berbasis query `q`.                                                          |
| Driver tasks    | `/api/drivers/tasks`, `/api/shipments/driver/tasks`                                                                                                                                                                | Fungsinya tumpang tindih. Jika ingin satu sumber kebenaran, ini kandidat untuk dirapikan.                 |
| Status workflow | `/api/shipments/:id/status`, `/api/shipments/:id/receive`, `/api/drivers/tasks/:assignmentId/confirm-pickup`, `/api/drivers/tasks/:assignmentId/confirm-delivery`, `/api/drivers/tasks/:assignmentId/report-issue` | Sama-sama endpoint operasional yang mengubah state shipment/task, hanya berbeda aktor dan langkah proses. |
| Auth flow       | `/api/auth/login`, `/api/auth/refresh`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/change-password`                                                                                       | Satu family untuk autentikasi dan pemulihan akses.                                                        |

## Ringkasan Scope

| Scope         | Area                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| Public        | `/`, `/ping`, sebagian endpoint auth seperti login, refresh, forgot/reset password, dan detail shipment by code. |
| Authenticated | Profil sendiri, change password, dan beberapa endpoint operasional yang butuh login.                             |
| Admin only    | Manajemen user, assign driver, monitoring, dashboard admin, dan beberapa endpoint lookup operasional.            |
| User only     | Dashboard user dan aksi yang hanya relevan untuk pemilik shipment tertentu.                                      |
| Driver only   | Validasi scan dan aksi konfirmasi tugas driver.                                                                  |
