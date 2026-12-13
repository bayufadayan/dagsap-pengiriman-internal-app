import "./BaSettingsPanel.css";

import { Plus } from "lucide-react";

export default function BaSettingsPanel({ activeTab }) {
  const panels = {
    role: {
      title: "Role Pengguna",
      description: "Atur akses creator dan verificator untuk Berita Acara.",
      action: "Daftarkan Pengguna",
      columns: ["Nama Pengguna", "Role", "Aksi"],
    },
    type: {
      title: "Daftar Type",
      description: "Atur tipe, template, dan field Berita Acara.",
      action: "Tambah Type",
      columns: ["Code", "Name", "Template URL", "Fields", "Status", "Aksi"],
    },
    flow: {
      title: "Flow Verifikasi",
      description: "Atur urutan dan role pada setiap tahap verifikasi.",
      action: "Buat Flow",
      columns: ["Nama Flow", "Step Approval", "Status", "Default", "Aksi"],
    },
    mapping: {
      title: "Mapping PIC",
      description: "Tentukan PIC untuk setiap tahap pada flow.",
      action: "Buat Mapping PIC",
      columns: ["Nama Mapping", "PIC per Step", "Status", "Default", "Aksi"],
    },
  };
  const panel = panels[activeTab];
  const needsType = activeTab === "flow" || activeTab === "mapping";

  return (
    <section
      id={`ba-settings-panel-${activeTab}`}
      className="admin-master__panel ba-settings__panel"
      role="tabpanel"
      aria-labelledby={`ba-settings-tab-${activeTab}`}
      tabIndex={0}
    >
      <div className="ba-settings__panel-heading">
        <div>
          <h2>{panel.title}</h2>
          <p>{panel.description}</p>
        </div>
        <button type="button" className="btn btn-primary ba-settings__add-button" disabled>
          <Plus size={17} aria-hidden="true" />
          {panel.action}
        </button>
      </div>

      {needsType && (
        <div className="ba-settings__filters">
          <label>
            Type Berita Acara
            <select className="form-select" disabled defaultValue="">
              <option value="">Pilih type</option>
            </select>
          </label>
          {activeTab === "mapping" && (
            <label>
              Flow Verifikasi
              <select className="form-select" disabled defaultValue="">
                <option value="">Pilih flow</option>
              </select>
            </label>
          )}
        </div>
      )}

      <div className="table-responsive">
        <table className="table align-middle ba-settings__table">
          <thead>
            <tr>
              {panel.columns.map((column) => <th key={column} scope="col">{column}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={panel.columns.length} className="ba-settings__empty">
                Data dan pengaturan belum tersedia.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
