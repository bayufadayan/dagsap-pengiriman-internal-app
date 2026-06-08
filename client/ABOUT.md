# ABOUT — Dagsap JNT Internal (Frontend)

Ringkasan singkat
- Aplikasi frontend untuk manajemen pengiriman internal (Dagsap) — melayani tiga peran utama: Admin, User (pengirim), dan Driver.
- Dibangun dengan React + Vite, fokus pada arsitektur berlapis: `api` → `hooks` (queries/mutations) → `stores` → `pages` → `components`.

**Tech Stack**
- **Framework / Build**: React 19, Vite 8
- **UI**: React Bootstrap, AG Grid, lucide-react icons
- **HTTP & API**: Axios (custom instance + refresh token flow)
- **State**: @tanstack/react-query (async cache), Zustand (persisted client store)
- **Forms & Validations**: react-hook-form, zod
- **Tooling**: ESLint, Prettier, Sass

**Tujuan & Ruang Lingkup Aplikasi**
- Memfasilitasi pembuatan, monitoring, dan penugasan pengiriman dokumen/barang.
- Admin: manajemen pengguna, plotting tugas, monitoring, laporan.
- User: membuat pengiriman, melihat status dan riwayat.
- Driver: menerima tugas, scanning QR, melihat history tugas.

**Alur Bisnis Utama (singkat)**
1. Pengguna (User/Admin) login → server mengeluarkan accessToken + refresh mechanism.
2. User membuat `shipment` melalui form → frontend memanggil API `POST /shipments`.
3. Admin melihat daftar pengiriman di AG Grid → dapat melakukan aksi (plot, assign, cancel).
4. Driver menerima tugas → menggunakan halaman `Scan` untuk konfirmasi pengambilan/pengiriman.
5. Semua data berinteraksi lewat API; status dan cache di-handle oleh React Query.

**Arsitektur & Alur Kode (lapisan penting)**
- `src/api/`: fungsi HTTP / service layer (menampung endpoint). Contoh: `src/api/authService.js`.
- `src/hooks/queries` & `src/hooks/mutations`: wrapper React Query yang membuat pemanggilan API mudah direuse.
- `src/stores/`: Zustand untuk state client-side yang butuh persist, mis. `authStore.js`.
- `src/pages/`: Pages (container) yang merakit UI, query, dan mutation.
- `src/components/`: komponen UI dan fitur bersama — usahakan komponen stateless dan kecil.

**Detail Teknis Penting**
- Token & refresh: `src/api/axiosInstance.js` menyediakan interceptor request/response — bila 401 terjadi akan mencoba refresh token sekali dan mengantri request-requests lain.
- Data fetching: gunakan `useQuery`/`useMutation` dari hooks yang sudah ada, jangan memanggil axios langsung dari page.
- Persisted auth: `zustand` dengan middleware `persist` menyimpan sebagian `user` ke localStorage.

**Cara Menjalankan (dev)**
1. Install dependencies: `npm install`
2. Copy env: `cp .env.example .env` lalu isi `VITE_API_BASE_URL` atau `VITE_API_URL` sesuai backend
3. Jalankan: `npm run dev`

**Konvensi & Best Practices (singkat untuk penerus proyek)**
- Pisahkan concerns: pages => container (fetch + state) + presentational components.
- Extract form logic ke hook atau komponen terpisah (jika form lebih kompleks gunakan `react-hook-form`).
- Letakkan semua pemanggilan API di `src/api/*` dan gunakan hooks di `src/hooks/*`.
- Hindari menumpuk util di satu file; bagi menjadi domain utils (`adminUtils`, `shipmentMapper`, dll.).
- Buat komponen kecil dan dapat diuji: `AdminSharedComponents.jsx` sudah baik sebagai tempat shared UI.

**Panduan Perluasan fitur (ringkas)**
- Menambah endpoint: buat function di `src/api/xxxService.js` → tambahkan hook di `src/hooks/queries` atau `mutations` → konsumsi di page/container.
- Menambah halaman protected: tambah route di `src/routes/index.jsx` dengan ProtectedRoute dan role yang sesuai.

**Perhatian / Technical Debt yang Perlu Ditangani**
- Beberapa halaman (mis. UsersAdminPage) mulai mengandung banyak tanggung jawab: segera refactor ke container + presentational components.
- `lib/utils/` berpotensi jadi dumping-ground; pertimbangkan pengorganisasian ulang ketika util bertambah.
- Tambahkan unit test untuk hooks kritikal dan integrasi ringan untuk page yang menangani banyak logika.

Jika mau, saya bisa: 1) buat checklist refaktor untuk `UsersAdminPage`, 2) pecah beberapa util, atau 3) tulis CONTRIBUTING.md singkat. Mau lanjut yang mana?
