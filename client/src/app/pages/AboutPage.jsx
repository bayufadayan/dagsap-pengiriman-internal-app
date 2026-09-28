import "./AboutPage.css";

import dagsapLogo from "@/assets/logo-dagsap.webp";

export default function AboutPage() {
  return (
    <main className="about-page">
      <div className="about-page__container">
        <header className="about-page__header">
          <div className="about-page__brand">
            <img
              className="about-page__logo"
              src={dagsapLogo}
              alt="Logo PT. Dagsap Endura Eatore"
              width="4725"
              height="3545"
            />
            <p className="about-page__company">PT. Dagsap Endura Eatore</p>
          </div>
          <nav className="about-page__navigation" aria-label="Bagian halaman Tentang">
            <a href="#tentang-spid">Tentang aplikasi</a>
            <a href="#alur-pengiriman">Alur pengiriman</a>
          </nav>
        </header>

        <section id="tentang-spid" className="about-page__intro" aria-labelledby="about-title">
          <div className="about-page__section-label">
            <p>Tentang aplikasi</p>
            <p>Untuk kebutuhan internal</p>
          </div>
          <div className="about-page__introduction">
            <h1 id="about-title" className="about-page__title">
              Sistem Pengiriman<br />
              Internal <span>Dagsap.</span>
            </h1>
            <div className="about-page__summary">
              <p>
                SPID adalah aplikasi pengiriman dokumen dan barang
                antarbagian di PT. Dagsap Endura Eatore.
              </p>
            </div>
          </div>
          <dl className="about-page__details">
            <div>
              <dt>Yang dikirim</dt>
              <dd>Dokumen &amp; barang</dd>
            </div>
            <div>
              <dt>Lingkup pengiriman</dt>
              <dd>Antarbagian di Dagsap</dd>
            </div>
          </dl>
        </section>

        <section id="alur-pengiriman" className="about-page__delivery" aria-labelledby="about-delivery-title">
          <div className="about-page__delivery-heading">
            <h2 id="about-delivery-title">Perjalanan sebuah kiriman.</h2>
            <p>Contoh alur untuk mengenal SPID.</p>
          </div>
          <div className="about-page__route">
            <div className="about-page__endpoint">
              <p className="about-page__route-label">Dari</p>
              <h3>Bagian pengirim</h3>
              <p>Menyiapkan kiriman dan tujuannya.</p>
            </div>
            <div className="about-page__transfer">
              <p>Penjemputan &amp; pengantaran</p>
              <span className="about-page__route-line" aria-hidden="true" />
              <p>Oleh driver</p>
            </div>
            <div className="about-page__endpoint about-page__endpoint--destination">
              <p className="about-page__route-label">Ke</p>
              <h3>Bagian penerima</h3>
              <p>Menerima dokumen atau barang.</p>
            </div>
          </div>
        </section>

        <footer className="about-page__footer">
          <p className="about-page__short-name">SPID</p>
          <p>Konten dummy untuk pratinjau. Penjelasan alur masih berupa contoh.</p>
        </footer>
      </div>
    </main>
  );
}
