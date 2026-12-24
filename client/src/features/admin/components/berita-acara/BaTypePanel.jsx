import "../../pages/AdminMasterPage.css";
import "./BaTypePanel.css";

import { FileText, Plus, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import useToast from "@/components/ui/toast/useToast";
import { getBaTypes } from "@/features/admin/api/berita-acara/adminBaTypeApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BaPanelError from "./BaPanelError";
import BaTypeModal from "./BaTypeModal";
import { getTemplateFileName } from "./baTypeTemplate";

const statusLabels = { draft: "Draft", active: "Aktif", inactive: "Nonaktif" };

export default function BaTypePanel() {
  const { showToast } = useToast();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadTypes() {
      setLoading(true);
      setError("");
      try {
        const data = await getBaTypes({ signal: controller.signal });
        if (!controller.signal.aborted) setTypes(data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message ?? "Daftar Type gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadTypes();
    return () => controller.abort();
  }, [refresh]);

  const rows = types.filter((type) => {
    const matchesQuery = `${type.code} ${type.name}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return matchesQuery && (!status || type.status === status);
  });

  const columns = [
    { field: "code", headerName: "Code", minWidth: 140 },
    { field: "name", headerName: "Nama Type", minWidth: 210, flex: 1 },
    {
      headerName: "Template",
      minWidth: 170,
      sortable: false,
      cellRenderer: (params) => {
        if (!params.data?.template_url) return "-";

        const fileName = getTemplateFileName(params.data.template_url);
        return (
          <a
            className="ba-type__template-attachment"
            href={params.data.template_url}
            target="_blank"
            rel="noopener noreferrer"
            title={fileName}
            aria-label={`Buka template Word ${fileName}`}
          >
            <span className="ba-type__template-word-icon" aria-hidden="true">
              W
            </span>
            <span className="ba-type__template-name">{fileName}</span>
          </a>
        );
      },
    },
    {
      headerName: "Fields",
      minWidth: 110,
      valueGetter: (params) => `${params.data?.fields?.length ?? 0} field`,
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 120,
      valueFormatter: (params) => statusLabels[params.value] ?? params.value,
      cellRenderer: (params) => {
        if (!params.value) return "-";
        const variant =
          params.value === "active"
            ? "text-bg-success"
            : params.value === "inactive"
              ? "text-bg-secondary"
              : "text-bg-light border text-dark";
        return (
          <span className={`badge ${variant}`}>{statusLabels[params.value] ?? params.value}</span>
        );
      },
    },
    {
      headerName: "Aksi",
      minWidth: 100,
      sortable: false,
      cellRenderer: (params) =>
        params.data && (
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => setEditing(params.data)}
          >
            Edit
          </button>
        ),
    },
  ];

  function handleSaved(warning) {
    setEditing(null);
    setRefresh((value) => value + 1);
    showToast({
      message: warning || "Type Berita Acara berhasil disimpan.",
      variant: warning ? "warning" : "success",
    });
  }

  return (
    <section
      id="ba-settings-panel-type"
      className="admin-master__panel ba-settings__panel ba-type__panel"
      role="tabpanel"
      aria-labelledby="ba-settings-tab-type"
      tabIndex={0}
    >
      <div className="ba-settings__panel-heading">
        <div className="ba-type__heading-info">
          <span className="ba-type__icon"><FileText size={20} aria-hidden="true" /></span>
          <div>
            <h2>Daftar Type</h2>
            <p>Atur tipe, template Word, dan field Berita Acara.</p>
          </div>
        </div>
        <div className="ba-settings__header-actions">
          <button
            type="button"
            className="btn btn-outline-primary ba-settings__refresh"
            aria-label="Muat ulang"
            title="Muat ulang"
            disabled={loading}
            onClick={() => setRefresh((value) => value + 1)}
          >
            <RefreshCw size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-primary ba-settings__add-button"
            onClick={() => setEditing({})}
          >
            <Plus size={17} aria-hidden="true" />
            Tambah Type
          </button>
        </div>
      </div>

      <div className="ba-type__filters">
        <label>
          Cari Type
          <input
            className="form-control"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari code atau nama"
          />
        </label>
        <label>
          Status
          <select
            className="form-select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Semua status</option>
            <option value="draft">Draft</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </label>
      </div>

      <div className="admin-master__table-top">
        <span className="badge rounded-pill text-bg-light border text-dark ba-settings__count">
          <span className="ba-settings__count-icon"><FileText size={13} aria-hidden="true" /></span>
          {loading ? "Memuat type..." : `${rows.length} type`}
        </span>
      </div>
      {error ? (
        <BaPanelError message={error} onRetry={() => setRefresh((value) => value + 1)} />
      ) : (
        <AdminDataGrid rows={rows} columns={columns} isLoading={loading} />
      )}

      {editing !== null && (
        <BaTypeModal
          type={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </section>
  );
}
