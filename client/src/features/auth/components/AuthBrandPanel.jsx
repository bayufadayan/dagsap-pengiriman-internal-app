import "./AuthBrandPanel.css";

import AppLogo from "@/assets/app-logo.svg";
import AuthIllustration from "@/assets/images/auth-illustration.png";
import TrackingSearchForm from "@/components/shared/tracking/TrackingSearchForm";

export default function AuthBrandPanel({ onTrackingSearch }) {
  return (
    <section className="auth-brand" aria-label="Tentang SPID">
      <img className="auth-brand__logo" src={AppLogo} alt="SPID" />
      <div className="auth-brand__intro">
        <h2>
          Sistem Pengiriman
          <br />
          Internal <span>Dagsap.</span>
        </h2>
        <p>Pengiriman dokumen dan barang PT. Dagsap Endura Eatore.</p>
      </div>
      <div className="auth-brand__content">
        <TrackingSearchForm onSearch={onTrackingSearch} />
      </div>
      <img
        className="auth-brand__illustration"
        src={AuthIllustration}
        alt=""
        aria-hidden="true"
        width="660"
        height="495"
      />
    </section>
  );
}
