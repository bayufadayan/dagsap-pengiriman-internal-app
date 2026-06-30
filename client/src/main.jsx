import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css';
import App from './App.jsx';

// CSS Import
import './index.css';
import "@/styles/main-layout.css";
import '@/styles/airmail-theme.css';
import '@/styles/reusable-components.css';
import '@/styles/ag-grid.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App /> 
  </StrictMode>,
)

// ===== Registrasi Service Worker (PWA) =====
// 'virtual:pwa-register' adalah module virtual yang disediakan oleh
// vite-plugin-pwa — bukan file fisik, jadi jangan bingung kalau IDE
// menampilkan "module not found" sebelum proses build pertama dijalankan.
//
// registerSW() akan otomatis mendaftarkan service worker yang sudah
// di-generate oleh plugin saat proses build (npm run build).
if ("serviceWorker" in navigator) {
  import("virtual:pwa-register")
    .then(({ registerSW }) => {
      registerSW({ immediate: true });
    })
    .catch(() => {
      // Aman diabaikan: kalau gagal import (misal browser sangat lama
      // atau sedang di environment development tanpa devOptions aktif),
      // app tetap berjalan normal sebagai web biasa, cuma tanpa PWA.
    });
}