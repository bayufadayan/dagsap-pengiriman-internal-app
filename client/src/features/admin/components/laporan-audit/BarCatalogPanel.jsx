import "../../pages/AdminMasterPage.css";
import "../berita-acara/BaSettingsPanel.css";

import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import useToast from "@/components/ui/toast/useToast";
import {
  deleteBarItem,
  getBarRoles,
  getBarSections,
  getBarTypes,
  saveBarItem,
} from "@/features/admin/api/barSettingsApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BarMappingModal from "./BarMappingModal";

export default function BarCatalogPanel() {
  const { showToast } = useToast();
  const [view, setView] = useState("types");
  const [types, setTypes] = useState([]);
  const [sections, setSections] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState(null);
  const [mapping, setMapping] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [typeData, sectionData, roleData] = await Promise.all([
          getBarTypes({ signal: controller.signal }),
          getBarSections({ signal: controller.signal }),
          getBarRoles({ signal: controller.signal }),
        ]);
        if (!controller.signal.aborted) {
          setTypes(typeData);
          setSections(sectionData);
          setRoles(roleData);
        }
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Konfigurasi audit gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [refresh]);

  function openEditor(item) {
    setCode(item?.code ?? "");
    setName(item?.name ?? "");
    setIsActive(item?.is_active ?? true);
    setModalError("");
    setEditing(item ?? {});
  }

  function saved() {
    setEditing(null);
    setMapping(null);
    setDeleting(null);
    setRefresh((value) => value + 1);
    showToast({ message: "Konfigurasi audit berhasil disimpan.", variant: "success" });
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      await saveBarItem(view, editing.id, {
        ...(view === "types" ? { code: code.trim() } : {}),
        name: name.trim(),
        is_active: isActive,
      });
      saved();
    } catch (requestError) {
      setModalError(requestError.response?.data?.message ?? "Data gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setSaving(true);
    setModalError("");
    try {
      await deleteBarItem(view, deleting.id);
      saved();
    } catch (requestError) {
      setModalError(requestError.response?.data?.message ?? "Data gagal dihapus.");
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    ...(view === "types" ? [{ field: "code", headerName: "Code", minWidth: 150 }] : []),
    { field: "name", headerName: view === "types" ? "Nama Type" : "Nama Section", minWidth: 190 },
    {
      field: "is_active",
      headerName: "Status",
      minWidth: 110,
      cellRenderer: ({ value }) => (
        <span className={`badge ${value ? "text-bg-success" : "text-bg-secondary"}`}>
          {value ? "Aktif" : "Nonaktif"}
        </span>
      ),
    },
    {
      headerName: view === "types" ? "Section" : "Type",
      minWidth: 200,
      valueGetter: ({ data }) =>
        data?.typeSections
          ?.map((entry) => (view === "types" ? entry.section?.name : entry.type?.name))
          .filter(Boolean)
          .join(", ") ?? "",
    },
    {
      headerName: "Aksi",
      minWidth: 270,
      sortable: false,
      cellRenderer: ({ data }) =>
        data && (
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => openEditor(data)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => setMapping(data)}
            >
              Kelola Relasi
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => {
                setModalError("");
                setDeleting(data);
              }}
            >
              Hapus
            </button>
          </div>
        ),
    },
  ];

  return (
    <section id="bar-settings-panel-type" role="tabpanel" aria-labelledby="bar-settings-tab-type" tabIndex={0} className="admin-master admin-master__panel ba-settings__panel">
      <div className="ba-settings__panel-heading">
        <div>
          <h2>Type Config</h2>
          <p>Kelola type, section, dan hubungan di antara keduanya.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading || Boolean(error)}
          onClick={() => openEditor(null)}
        >
          Tambah {view === "types" ? "Type" : "Section"}
        </button>
      </div>
      <div className="ba-settings__filters">
        <label htmlFor="bar-catalog-view">Tampilkan berdasarkan
          <select id="bar-catalog-view" className="form-select" value={view} onChange={(event) => setView(event.target.value)}>
            <option value="types">Type</option>
            <option value="sections">Section</option>
          </select>
        </label>
      </div>
      <div className="admin-master__table-top">
        <span>{view === "types" ? `${types.length} type` : `${sections.length} section`}</span>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          disabled={loading}
          onClick={() => setRefresh((value) => value + 1)}
        >
          Muat ulang
        </button>
      </div>
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : (
        <AdminDataGrid
          rows={view === "types" ? types : sections}
          columns={columns}
          isLoading={loading}
        />
      )}
      {editing && (
        <Modal show centered backdrop="static" onHide={saving ? undefined : () => setEditing(null)}>
          <form onSubmit={save}>
            <Modal.Header closeButton={!saving}>
              <Modal.Title>
                {editing.id ? "Edit" : "Tambah"} {view === "types" ? "Type" : "Section"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {modalError && (
                <div className="alert alert-danger" role="alert">
                  {modalError}
                </div>
              )}
              <div className="d-flex flex-column gap-3">
                {view === "types" && (
                  <div>
                    <label htmlFor="bar-type-code" className="form-label">
                      Code
                    </label>
                    <input
                      id="bar-type-code"
                      className="form-control"
                      required
                      maxLength={50}
                      value={code}
                      onChange={(event) => setCode(event.target.value)}
                      placeholder="Contoh: AUDIT_ROUTINE"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="bar-catalog-name" className="form-label">
                    Nama {view === "types" ? "Type" : "Section"}
                  </label>
                  <input
                    id="bar-catalog-name"
                    className="form-control"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={
                      view === "types" ? "Contoh: Audit Rutin" : "Contoh: Kas Operasional"
                    }
                  />
                </div>
                <label className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />
                  Aktif
                </label>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={saving}
                onClick={() => setEditing(null)}
              >
                Batal
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </Modal.Footer>
          </form>
        </Modal>
      )}
      {mapping && (
        <BarMappingModal
          kind={view}
          item={mapping}
          types={types}
          sections={sections}
          roles={roles}
          onClose={() => {
            setMapping(null);
            setRefresh((value) => value + 1);
          }}
          onSaved={saved}
        />
      )}
      {deleting && (
        <Modal show centered onHide={saving ? undefined : () => setDeleting(null)}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title>Hapus {view === "types" ? "Type" : "Section"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {modalError && (
              <div className="alert alert-danger" role="alert">
                {modalError}
              </div>
            )}
            Hapus <strong>{deleting.name}</strong>?
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={saving}
              onClick={() => setDeleting(null)}
            >
              Batal
            </button>
            <button type="button" className="btn btn-danger" disabled={saving} onClick={remove}>
              {saving ? "Menghapus..." : "Hapus"}
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </section>
  );
}
