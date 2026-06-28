import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    VitePWA({
      // autoUpdate: service worker baru otomatis "ambil alih" begitu user
      // reload/buka tab baru, tanpa perlu user manual clear cache.
      registerType: "autoUpdate",

      // Folder tempat manifest & service worker akan ditaruh saat build.
      // Default sudah "dist" mengikuti output build Vite, jadi tidak perlu diubah.

      // Manifest = metadata yang dibaca browser/OS saat app di-install.
      manifest: {
        name: "Dagsap SPID",
        short_name: "SPID",
        description: "Sistem Pengiriman Internal Dagsap Endura Eatore",
        start_url: "/",
        display: "standalone", // kunci utama: tampil tanpa address bar, seperti native app
        background_color: "#EAF1FB", // warna splash screen sebelum app fully load
        theme_color: "#0B4DBA", // warna address bar / status bar Android
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          // Uncomment kalau sudah generate versi maskable:
          // {
          //   src: "/icons/icon-maskable-192.png",
          //   sizes: "192x192",
          //   type: "image/png",
          //   purpose: "maskable",
          // },
          // { 
          //   src: "/icons/icon-maskable-512.png",
          //   sizes: "512x512",
          //   type: "image/png",
          //   purpose: "maskable",
          // },
        ],
      },

      // Workbox = library di balik layar yang generate service worker.
      // Konfigurasi di bawah ini nentuin strategi caching.
      workbox: {
        // Default limit Workbox adalah 2 MiB. Bundle JS SPID saat ini ~2.7 MB
        // (belum di-code-split per halaman/role), jadi kita naikkan limitnya
        // ke 4 MiB supaya tetap bisa di-precache utuh untuk MVP.
        // TODO: pertimbangkan code splitting per role (admin/driver/pic/user)
        // supaya bundle lebih kecil dan first-load lebih ringan di lokasi
        // dengan sinyal lemah.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024, // 4 MiB

        // Asset hasil build (JS, CSS, HTML, font, gambar) di-precache otomatis
        // saat service worker pertama kali install. Ini yang bikin "app shell"
        // (sidebar, layout) tetap muncul walau offline.
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],

        // Untuk semua request ke API backend (origin beda dari frontend),
        // pakai strategi Network First: coba network dulu, baru fallback ke
        // cache kalau gagal/offline. Ini PENTING supaya data shipment yang
        // ditampilkan selalu yang terbaru, bukan data lama dari cache.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => {
              const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "";
              return apiBaseUrl && url.href.startsWith(apiBaseUrl);
            },
            handler: "NetworkFirst",
            options: {
              cacheName: "spid-api-cache",
              networkTimeoutSeconds: 5, // kalau network lebih dari 5 detik, anggap gagal & pakai cache
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },

      // Supaya service worker juga aktif saat development (npm run dev),
      // bukan cuma saat production build. Berguna untuk testing cepat,
      // tapi boleh dihapus kalau dirasa mengganggu proses development.
      devOptions: {
        enabled: false, // set true sementara kalau mau test PWA langsung dari `npm run dev`
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@utils": path.resolve(__dirname, "./src/utils"),
    },
  },
  server: {
    allowedHosts: [
      "vicontiel-uncomprehensive-zora.ngrok-free.dev",
      "spid-woad.vercel.app",
      "bl65c4t2-3000.asse.devtunnels.ms",
      "localhost",
    ],
    host: true,
  },
});