import "./AuthBrandPanel.css";

import AppLogo from "@/assets/app-logo.svg";
import AuthIllustration from "@/assets/images/auth-illustration.png";

export default function AuthBrandPanel({ children }) {
  return (
    <section className="auth-brand" aria-label="Tentang SPID">
      <img className="auth-brand__logo" src={AppLogo} alt="SPID" />
      <div className="auth-brand__intro">
        <h2>
          Sistem Pengiriman
          <br />
          Internal <span>Dagsap.</span>
        </h2>
        <p>Pengiriman dokumen dan barang antarbagian di PT Dagsap Endura Eatore.</p>
      </div>
      <img
        className="auth-brand__illustration"
        src={AuthIllustration}
        alt="Ilustrasi dokumen dan barang yang terhubung melalui jalur pengiriman"
        width="660"
        height="495"
      />
      {children && <div className="auth-brand__content">{children}</div>}
    </section>
  );
}
