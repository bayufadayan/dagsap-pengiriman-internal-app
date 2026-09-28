import "./LoadingPage.css";

import { Mail } from "lucide-react";

import dagsapLogo from "@/assets/logo-dagsap.webp";

export default function LoadingPage({ message = "Tunggu sebentar, sedang mengambil data..." }) {
  return (
    <main className="loading-page">
      <svg
        className="loading-page__backdrop"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M0 180C360 280 500 206 760 130S1190 -70 1440 35V280H0Z"
          fill="currentColor"
          opacity="0.06"
        />
        <path
          d="M0 230C330 300 700 245 940 210S1250 140 1440 205V280H0Z"
          fill="currentColor"
          opacity="0.1"
        />
      </svg>

      <header className="loading-page__brand">
        <img
          className="loading-page__logo"
          src={dagsapLogo}
          alt="Logo PT. Dagsap Endura Eatore"
          width="4725"
          height="3545"
        />
        <div className="loading-page__brand-copy">
          <p className="loading-page__app-description">Sistem Pengiriman Internal</p>
          <p className="loading-page__company">PT. Dagsap Endura Eatore</p>
        </div>
      </header>

      <div className="loading-page__content">
        <div className="loading-page__mail-route" aria-hidden="true">
          <span className="loading-page__mail">
            <Mail size={56} strokeWidth={1.5} />
          </span>
        </div>

        <div className="loading-page__status" role="status" aria-live="polite" aria-atomic="true">
          <h1 className="loading-page__title">Sedang memuat</h1>
          <p className="loading-page__message">{message}</p>
        </div>
        <div className="loading-page__progress" aria-hidden="true" />
      </div>
    </main>
  );
}
