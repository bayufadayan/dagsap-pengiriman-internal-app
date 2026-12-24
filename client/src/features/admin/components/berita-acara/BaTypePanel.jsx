import "../../pages/AdminMasterPage.css";
import "./BaTypePanel.css";

import { Eye, FileText, Plus, RefreshCw, Workflow } from "lucide-react";
import { useEffect, useState } from "react";

import ActionButton from "@/components/ui/action-button/ActionButton";
import EditButton from "@/components/ui/action-button/EditButton";
import useToast from "@/components/ui/toast/useToast";
import { getBaTypes } from "@/features/admin/api/berita-acara/adminBaTypeApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BaPanelError from "./BaPanelError";
import BaTypeFieldsModal from "./BaTypeFieldsModal";
import BaTypeFieldSummary from "./BaTypeFieldSummary";
import BaTypeFlowModal from "./BaTypeFlowModal";
import BaTypeModal from "./BaTypeModal";
import { getTemplateFileName } from "./baTypeTemplate";
import BaTypeTemplatePreviewModal from "./BaTypeTemplatePreviewModal";

const statusLabels = { draft: "Draft", active: "Aktif", inactive: "Nonaktif" };

export default function BaTypePanel() {
  const { showToast } = useToast();
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const [fieldEditor, setFieldEditor] = useState(null);
  const [flowViewer, setFlowViewer] = useState(null);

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

  const columns = [
    {
      headerName: "No.",
      width: 60,
      maxWidth: 60,
      sortable: false,
      filter: false,
      valueGetter: (params) => (params.node?.rowIndex == null ? "" : params.node.rowIndex + 1),
    },
    {
      field: "code",
      headerName: "Code",
      width: 120,
      minWidth: 90,
    },
    {
      field: "name",
      headerName: "Nama Tipe",
      width: 240,
      minWidth: 240,
    },
    {
      headerName: "Template",
      minWidth: 240,
      sortable: false,
      cellRenderer: (params) => {
        if (!params.data?.template_url) return "-";

        const fileName = getTemplateFileName(params.data.template_url);
        return (
          <button
            type="button"
            className="ba-type__template-attachment"
            title={fileName}
            aria-label={`Pratinjau template Word ${fileName}`}
            onClick={() => setPreviewing(params.data)}
          >
            <span className="ba-type__template-word-icon" aria-hidden="true">
              W
            </span>
            <span className="ba-type__template-name">{fileName}</span>
            <span className="ba-type__format-badge" aria-hidden="true">
              DOCX
            </span>
          </button>
        );
      },
    },
    {
      headerName: "Fields",
      minWidth: 320,
      flex: 1,
      cellClass: "ba-type__fields-grid-cell",
      sortable: false,
      filter: false,
      valueGetter: (params) =>
        (params.data?.fields ?? []).map((field) => `${field.label} ${field.key}`).join(" "),
      cellRenderer: ({ data }) => {
        if (!data) return null;
        const fields = data.fields ?? [];
        return (
          <div className="ba-type__fields-cell">
            <BaTypeFieldSummary fields={fields} />
            <button
              type="button"
              className="ba-type__field-button"
              aria-label={`${fields.length ? "Lihat Fields" : "Tambah Field"} untuk ${data.name}`}
              title={fields.length ? "Lihat Fields" : "Tambah Field"}
              onClick={() => setFieldEditor({ type: data, initialAdd: !fields.length })}
            >
              {fields.length ? (
                <Eye size={17} aria-hidden="true" />
              ) : (
                <Plus size={17} aria-hidden="true" />
              )}
            </button>
          </div>
        );
      },
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 150,
      width: 150,
      valueFormatter: (params) => statusLabels[params.value] ?? params.value,
      cellRenderer: (params) => {
        if (!params.value) return "-";
        return (
          <span className={`ba-type__status ba-type__status--${params.value}`}>
            <span className="ba-type__status-dot" aria-hidden="true" />
            {statusLabels[params.value] ?? params.value}
          </span>
        );
      },
    },
    {
      headerName: "Aksi",
      minWidth: 120,
      sortable: false,
      filter: false,
      cellRenderer: ({ data }) => data && (
        <div className="ba-type__actions">
          <EditButton onClick={() => setEditing(data)} />
          <ActionButton
            label="Lihat Flow"
            icon={<Workflow size={16} strokeWidth={2} aria-hidden="true" />}
            className="ba-type__flow-button"
            title="Lihat Flow"
            aria-label={`Lihat Flow untuk ${data.name}`}
            onClick={() => setFlowViewer(data)}
          />
        </div>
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

  function handleFieldsSaved(warning) {
    setFieldEditor(null);
    setRefresh((value) => value + 1);
    showToast({
      message: warning || "Fields berhasil disimpan.",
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
          <span className="ba-type__icon">
            <FileText size={20} aria-hidden="true" />
          </span>
          <div>
            <h2>Daftar Tipe</h2>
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
            Tambah Tipe
          </button>
        </div>
      </div>

      <div className="admin-master__table-top">
        <span className="badge rounded-pill text-bg-light border text-dark ba-settings__count">
          <span className="ba-settings__count-icon">
            <FileText size={13} aria-hidden="true" />
          </span>
          {loading ? "Memuat type..." : `${types.length} Tipe `}
        </span>
      </div>
      {error ? (
        <BaPanelError message={error} onRetry={() => setRefresh((value) => value + 1)} />
      ) : (
        <AdminDataGrid rows={types} columns={columns} isLoading={loading} />
      )}

      {editing !== null && (
        <BaTypeModal
          type={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
      {previewing !== null && (
        <BaTypeTemplatePreviewModal type={previewing} onClose={() => setPreviewing(null)} />
      )}
      {fieldEditor !== null && (
        <BaTypeFieldsModal
          type={fieldEditor.type}
          initialAdd={fieldEditor.initialAdd}
          onClose={() => setFieldEditor(null)}
          onSaved={handleFieldsSaved}
        />
      )}
      {flowViewer !== null && (
        <BaTypeFlowModal type={flowViewer} onClose={() => setFlowViewer(null)} />
      )}
    </section>
  );
}
