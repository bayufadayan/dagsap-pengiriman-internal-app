import "./CreateBeritaAcaraPage.css";

import { renderAsync } from "docx-preview";
import Docxtemplater from "docxtemplater";
import { ChevronDown, Columns2, Eye, SquarePen, Star } from "lucide-react";
import PizZip from "pizzip";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";

import templateUrl from "./berita-acara-template.docx?url";

const REASON_OPTIONS = [
  "Kesalahan Harga Satuan",
  "Kesalahan Diskon Reguler",
  "Kesalahan Diskon Pembayaran",
  "Kesalahan Biaya Antar",
  "Update Biaya Antar",
  "Kesalahan Kuantitas Barang",
];

const ADMIN_OPTIONS = [
  "Sabila",
  "Isna Mutoharoh",
  "Karlina Angelia",
  "Nely Faoziyah",
  "Eka Rosaliana",
  "Suaslam Ramadhan",
  "Ika Aprilia Rizka Azzahro",
  "Dina Rosiana",
  "Dyah Ratna Kunareswari",
];

const VIEW_MODES = [
  { value: "editor", label: "Editor", icon: SquarePen },
  { value: "split", label: "Split", icon: Columns2 },
  { value: "preview", label: "Preview", icon: Eye },
];

const currentYear = String(new Date().getFullYear()).slice(-2);
const INITIAL_DATA = {
  reason: "",
  baNumber: `${currentYear}00001`,
  customerName: "",
  invoiceDate: "",
  invoiceNumber: "",
  reasonDetail: "",
  invoiceImpact: "",
  place: "",
  date: "",
  adminName: "",
};

function formatTanggal(value) {
  if (!value) {
    return "";
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getDocumentData(data) {
  return {
    ...data,
    date: formatTanggal(data.date),
    invoiceDate: formatTanggal(data.invoiceDate),
  };
}

function InlineInput({ value, onChange, placeholder, minWidth = "80px" }) {
  const inputRef = useRef(null);

  useLayoutEffect(() => {
    const element = inputRef.current;

    if (element && element.textContent !== value) {
      element.textContent = value;
    }
  }, [value]);

  return (
    <span
      ref={inputRef}
      spellCheck={false}
      className="ba-inline-input"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label={placeholder}
      data-placeholder={placeholder}
      data-empty={!value}
      data-field-filled={Boolean(value.trim())}
      style={{ "--field-width": minWidth }}
      onInput={(e) => {
        const element = e.currentTarget;
        const text = element.textContent || "";

        if (!text) {
          element.replaceChildren();
        }

        onChange(text);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
        }
      }}
    />
  );
}

function BeritaAcaraEditor({ data, onChange, favorites, onToggleFavorite, showFieldHints }) {
  const sortedAdmins = [...ADMIN_OPTIONS].sort(
    (a, b) => Number(favorites.includes(b)) - Number(favorites.includes(a)) || a.localeCompare(b, "id"),
  );

  return (
    <div className="ba-paper-scale">
      <article className="ba-paper" data-show-field-hints={showFieldHints}>
        <h1 className="ba-document-title">Berita Acara</h1>

        <div className="ba-recipient">
          <div>Kepada Yth.</div>
          <div>Departemen FAT (Finance, Accounting & Tax)</div>
          <div>Di Tempat</div>
        </div>

        <div className="ba-document-meta">
          <div>
            Perihal: Permohonan Revisi Faktur Penjualan{" "}
            <select
              className="ba-inline-select"
              data-field-filled={Boolean(data.reason)}
              aria-label="Perihal berita acara"
              value={data.reason}
              onChange={(e) => onChange("reason", e.target.value)}
            >
              <option value="" disabled>
                [PILIH]
              </option>

              {REASON_OPTIONS.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </div>

          <div>
            Nomor Berita Acara: BA/PT.DEE/RFPJ/
            <InlineInput
              value={data.baNumber}
              placeholder="Nomor BA"
              minWidth="80px"
              onChange={(value) => onChange("baNumber", value)}
            />
          </div>
        </div>

        <div className="ba-document-content">
          <p>
            Dengan ini kami ajukan revisi faktur penjualan atas nama{" "}
            <InlineInput
              value={data.customerName}
              placeholder="Nama konsumen"
              minWidth="100px"
              onChange={(value) => onChange("customerName", value)}
            />{" "}
            tanggal{" "}
            <input
              type="date"
              className="ba-date-input"
              data-field-filled={Boolean(data.invoiceDate)}
              aria-label="Tanggal faktur"
              value={data.invoiceDate}
              onChange={(event) => onChange("invoiceDate", event.target.value)}
            />{" "}
            No. faktur{" "}
            <InlineInput
              value={data.invoiceNumber}
              placeholder="No. faktur"
              minWidth="80px"
              onChange={(value) => onChange("invoiceNumber", value)}
            />{" "}
            karena{" "}
            <InlineInput
              value={data.reasonDetail}
              placeholder="Keterangan kesalahan"
              minWidth="180px"
              onChange={(value) => onChange("reasonDetail", value)}
            />{" "}
            <InlineInput
              value={data.invoiceImpact}
              placeholder="Dampak perubahan faktur"
              minWidth="180px"
              onChange={(value) => onChange("invoiceImpact", value)}
            />
            . Atas kondisi tersebut kami mohon untuk melakukan revisi faktur penjualan agar datanya
            menjadi benar sebagai dasar penagihan kepada konsumen dan penerbitan atau revisi faktur
            pajak.
          </p>

          <p>
            Demikian berita acara ini kami buat, kami mohon maaf atas kelalain kami dan kami akan
            berusaha agar kejadian serupa tidak terulang kembali di masa yang akan datang. Atas
            perhatian dan kerjasamanya kami ucapkan terima kasih.
          </p>
        </div>

        <div className="ba-document-footer">
          <div className="ba-place-date">
            <InlineInput
              value={data.place}
              placeholder="Tempat"
              minWidth="120px"
              onChange={(value) => onChange("place", value)}
            />
            {", "}
            <input
              type="date"
              className="ba-date-input"
              data-field-filled={Boolean(data.date)}
              aria-label="Tanggal berita acara"
              value={data.date}
              onChange={(event) => onChange("date", event.target.value)}
            />
          </div>

          <div className="ba-signatures">
            <div className="ba-signature">
              <div>Dibuat Oleh.</div>
              <div className="ba-signature-space" />
              <details
                className="ba-admin-dropdown"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    event.currentTarget.open = false;
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.currentTarget.open = false;
                    event.currentTarget.querySelector("summary")?.focus();
                  }
                }}
              >
                <summary
                  aria-label={`Nama admin pembuat: ${data.adminName || "Pilih nama admin"}`}
                  data-field-filled={Boolean(data.adminName)}
                >
                  <span>{data.adminName || "Pilih nama admin"}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className="ba-admin-list" role="group" aria-label="Pilihan nama admin">
                  {sortedAdmins.map((name) => (
                    <div className="ba-admin-option" key={name}>
                      <button
                        type="button"
                        className="ba-admin-name"
                        onClick={(event) => {
                          onChange("adminName", name);
                          const dropdown = event.currentTarget.closest("details");
                          dropdown.open = false;
                          dropdown.querySelector("summary")?.focus();
                        }}
                      >
                        {name}
                      </button>
                      <button
                        type="button"
                        className="ba-favorite-button"
                        aria-label={`${favorites.includes(name) ? "Hapus" : "Tambahkan"} ${name} ${favorites.includes(name) ? "dari" : "ke"} favorit`}
                        aria-pressed={favorites.includes(name)}
                        onClick={() => onToggleFavorite(name)}
                      >
                        <Star size={16} fill={favorites.includes(name) ? "currentColor" : "none"} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </details>
              <div>Admin</div>
            </div>

            <div className="ba-signature">
              <div>Diketahui Oleh,</div>
              <div className="ba-signature-space" />
              <div>Resa Anwar</div>
              <div>Account Receivable</div>
            </div>

            <div className="ba-signature">
              <div>Diketahui Oleh,</div>
              <div className="ba-signature-space" />
              <div>Adar Rusmana</div>
              <div>Tax Supervisor</div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function BeritaAcaraPreview({ data, template }) {
  const previewRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!template) return;

    let cancelled = false;

    const timeout = setTimeout(async () => {
      try {
        setError("");

        const zip = new PizZip(template);

        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
        });

        doc.render(getDocumentData(data));

        const blob = doc.getZip().generate({
          type: "blob",
          mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        });

        const container = document.createElement("div");

        await renderAsync(blob, container, container, {
          className: "ba-docx",
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          useBase64URL: true,
        });

        if (!cancelled && previewRef.current) {
          previewRef.current.replaceChildren(...container.childNodes);
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setError("Gagal menampilkan preview dokumen.");
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [data, template]);

  return (
    <div className="ba-preview">
      {error && <div className="alert alert-danger">{error}</div>}

      {!template && <div className="text-center text-muted py-5">Memuat template...</div>}

      <div className="ba-paper-scale" ref={previewRef} />
    </div>
  );
}

export default function CreateBeritaAcaraPage() {
  const [viewMode, setViewMode] = useState("split");
  const [showFieldHints, setShowFieldHints] = useState(false);
  const { user } = useAuth();
  const userName = user?.name?.trim().toLowerCase();
  const matchedAdmin = ADMIN_OPTIONS.find((name) => name.trim().toLowerCase() === userName);
  const favoritesKey = `berita-acara:favorites:${user.id}`;

  const [data, setData] = useState(() => ({
    ...INITIAL_DATA,
    adminName: matchedAdmin ?? "",
  }));
  const [favorites, setFavorites] = useState(() => {
    let saved = [];

    try {
      const stored = JSON.parse(localStorage.getItem(favoritesKey) ?? "[]");
      if (Array.isArray(stored)) saved = stored.filter((name) => ADMIN_OPTIONS.includes(name));
    } catch (error) {
      console.error("Gagal membaca favorit admin:", error);
    }

    if (matchedAdmin && !saved.includes(matchedAdmin)) saved.push(matchedAdmin);
    return saved;
  });
  const [template, setTemplate] = useState(null);
  const [templateError, setTemplateError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(favoritesKey, JSON.stringify(favorites));
    } catch (error) {
      console.error("Gagal menyimpan favorit admin:", error);
    }
  }, [favorites, favoritesKey]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTemplate() {
      try {
        const response = await fetch(templateUrl, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Template tidak ditemukan.");
        }

        const buffer = await response.arrayBuffer();

        setTemplate(buffer);
      } catch (err) {
        if (err.name !== "AbortError") {
          setTemplateError("Gagal memuat template Word.");
          console.error(err);
        }
      }
    }

    loadTemplate();

    return () => controller.abort();
  }, []);

  const handleChange = (field, value) => {
    setData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  function toggleFavorite(name) {
    setFavorites((previous) =>
      previous.includes(name)
        ? previous.filter((favorite) => favorite !== name)
        : [...previous, name],
    );
  }

  function handleDownload() {
    if (!template) {
      return;
    }

    try {
      const zip = new PizZip(template);

      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      doc.render(getDocumentData(data));

      const blob = doc.getZip().generate({
        type: "blob",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "berita-acara.docx";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Gagal membuat dokumen:", error);
    }
  }

  return (
    <div className="berita-acara-page">
      <PageHeader
        title="Berita Acara"
        description="Buat berita acara secara praktis."
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Berita Acara" },
        ]}
        backLabel="Kembali"
        onBack={() => window.history.back()}
      />

      <div className="ba-toolbar">
        <div className="ba-view-switcher" role="group" aria-label="Mode tampilan">
          {VIEW_MODES.map((mode) => {
            const Icon = mode.icon;

            return (
              <button
                key={mode.value}
                type="button"
                aria-pressed={viewMode === mode.value}
                className={`ba-view-button ${viewMode === mode.value ? "active" : ""}`}
                onClick={() => setViewMode(mode.value)}
              >
                <Icon size={16} strokeWidth={1.8} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="ba-download-button"
          onClick={handleDownload}
          disabled={!template}
        >
          <span className="ba-word-icon" aria-hidden="true">W</span>
          Download Word
        </button>
      </div>

      <div className={`ba-workspace ba-view-${viewMode}`}>
        {viewMode !== "preview" && (
          <section className="ba-panel">
            <div className="ba-panel-header">
              <SquarePen size={16} />
              <span>Editor</span>
              <label className="ba-field-hints-toggle">
                <input
                  type="checkbox"
                  role="switch"
                  checked={showFieldHints}
                  onChange={(event) => setShowFieldHints(event.target.checked)}
                />
                Tandai kolom
              </label>
            </div>

            <div className="ba-pane">
              <BeritaAcaraEditor
                data={data}
                onChange={handleChange}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                showFieldHints={showFieldHints}
              />
            </div>
          </section>
        )}

        {viewMode !== "editor" && (
          <section className="ba-panel">
            <div className="ba-panel-header">
              <Eye size={16} />
              <span>Preview</span>
            </div>

            <div className="ba-pane">
              {templateError ? (
                <div className="alert alert-danger">{templateError}</div>
              ) : (
                <BeritaAcaraPreview data={data} template={template} />
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
