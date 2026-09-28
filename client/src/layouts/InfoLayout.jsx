import "./InfoLayout.css";

import dagsapLogo from "@/assets/logo-dagsap.webp";
import MyButton from "@/components/ui/MyButton";

export default function InfoLayout({ title, message, showButton = true, children }) {
  return (
    <main className="info-layout">
      <svg
        className="info-layout__backdrop"
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M1440 0H1280C1060 170 1320 340 1080 580S1130 830 870 1000H1440Z"
          fill="currentColor"
          opacity="0.08"
        />
        <path
          d="M1440 0H1370C1180 180 1400 380 1190 600S1240 850 1010 1000H1440Z"
          fill="currentColor"
          opacity="0.16"
        />
        <path
          d="M1440 120C1290 310 1500 420 1300 650S1320 870 1160 1000H1440Z"
          fill="currentColor"
        />
      </svg>

      <header className="info-layout__brand">
        <img
          className="info-layout__logo"
          src={dagsapLogo}
          alt="Logo PT. Dagsap Endura Eatore"
          width="4725"
          height="3545"
        />
        <div className="info-layout__brand-copy">
          <p className="info-layout__app-description">Sistem Pengiriman Internal</p>
          <p className="info-layout__company">PT. Dagsap Endura Eatore</p>
        </div>
      </header>

      <div className="info-layout__content">
        <h1 className="info-layout__title">{title}</h1>
        <p className="info-layout__message">{message}</p>
        {children && <div className="info-layout__children">{children}</div>}

        {showButton && (
          <MyButton className="info-layout__back-button" href="/">
            Kembali ke halaman utama
          </MyButton>
        )}
      </div>
    </main>
  );
}
