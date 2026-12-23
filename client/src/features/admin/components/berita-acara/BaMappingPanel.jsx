import "../../pages/AdminMasterPage.css";
import "./BaSettingsPanel.css";
import "./BaMappingPanel.css";

import { Plus, RefreshCw, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import useToast from "@/components/ui/toast/useToast";
import { getBaApprovalFlows } from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";
import {
  getBaPicMapping,
  getBaPicMappings,
  setDefaultBaPicMapping,
} from "@/features/admin/api/berita-acara/adminBaPicMappingApi";
import { getBaTypes } from "@/features/admin/api/berita-acara/adminBaTypeApi";
import { getBaUserRoles } from "@/features/admin/api/berita-acara/adminBaUserRoleApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BaMappingModal from "./BaMappingModal";
import BaPanelError from "./BaPanelError";

export default function BaMappingPanel() {
  const { showToast } = useToast();
  const [types, setTypes] = useState([]);
  const [flows, setFlows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [typeId, setTypeId] = useState("");
  const [flowId, setFlowId] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState("");
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [savingDefault, setSavingDefault] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadData() {
      setLoading(true);
      setError("");
      try {
        const options = { signal: controller.signal };
        const [typeData, flowData, roleData, mappingData] = await Promise.all([
          getBaTypes(options),
          getBaApprovalFlows(options),
          getBaUserRoles(options),
          getBaPicMappings(options),
        ]);
        if (!controller.signal.aborted) {
          setTypes(typeData);
          setFlows(flowData);
          setRoles(roleData);
          setMappings(mappingData);
        }
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Data mapping gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadData();
    return () => controller.abort();
  }, [refresh]);

  useEffect(() => {
    if (!viewing) return undefined;
    const controller = new AbortController();
    async function loadDetail() {
      setLoadingDetail(true);
      setDetailError("");
      setDetail(null);
      try {
        const data = await getBaPicMapping(viewing.id, { signal: controller.signal });
        if (!controller.signal.aborted) setDetail(data);
      } catch (requestError) {
        if (!controller.signal.aborted)
          setDetailError(requestError.response?.data?.message ?? "Detail mapping gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoadingDetail(false);
      }
    }
    loadDetail();
    return () => controller.abort();
  }, [viewing]);

  const rows = mappings.filter((mapping) => {
    const flow = flows.find((item) => String(item.id) === String(mapping.ba_approval_flow_id));
    return (
      (!typeId || String(flow?.ba_type_id) === typeId) &&
      (!flowId || String(mapping.ba_approval_flow_id) === flowId)
    );
  });
  async function handleDefault(mapping) {
    setSavingDefault(true);
    try {
      await setDefaultBaPicMapping(mapping.id);
      setRefresh((value) => value + 1);
      showToast({ message: "Mapping default berhasil ditetapkan.", variant: "success" });
    } catch (requestError) {
      showToast({
        message: requestError.response?.data?.message ?? "Mapping default gagal ditetapkan.",
        variant: "danger",
      });
    } finally {
      setSavingDefault(false);
    }
  }
  const columns = [
    ...(!typeId
      ? [
          {
            headerName: "Type BA",
            minWidth: 160,
            valueGetter: (params) => {
              const flow = flows.find(
                (item) => String(item.id) === String(params.data?.ba_approval_flow_id),
              );
              return (
                types.find((item) => String(item.id) === String(flow?.ba_type_id))?.name ?? "-"
              );
            },
          },
        ]
      : []),
    ...(!flowId
      ? [
          {
            headerName: "Flow",
            minWidth: 160,
            valueGetter: (params) =>
              flows.find((item) => String(item.id) === String(params.data?.ba_approval_flow_id))
                ?.name ?? "-",
          },
        ]
      : []),
    { field: "name", headerName: "Nama Mapping", minWidth: 180, flex: 1 },
    {
      headerName: "PIC per Step",
      minWidth: 140,
      sortable: false,
      cellRenderer: (params) =>
        params.data && (
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => setViewing(params.data)}
          >
            Lihat PIC
          </button>
        ),
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 120,
      cellRenderer: (params) =>
        params.value && (
          <span
            className={`badge ${params.value === "active" ? "text-bg-success" : params.value === "inactive" ? "text-bg-secondary" : "text-bg-light border text-dark"}`}
          >
            {params.value === "active"
              ? "Aktif"
              : params.value === "inactive"
                ? "Nonaktif"
                : "Draft"}
          </span>
        ),
    },
    ...(flowId
      ? [
          {
            headerName: "Default",
            minWidth: 170,
            sortable: false,
            cellRenderer: (params) =>
              params.data &&
              (params.data.is_default ? (
                <span className="badge text-bg-primary">Default</span>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  disabled={savingDefault || loading}
                  onClick={() => handleDefault(params.data)}
                >
                  Jadikan Default
                </button>
              )),
          },
        ]
      : []),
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
  const detailFlow = flows.find((flow) => String(flow.id) === String(viewing?.ba_approval_flow_id));
  const detailSteps = (detailFlow?.steps ?? []).filter((step) => step.role === "verificator");

  return (
    <section
      id="ba-settings-panel-mapping"
      className="admin-master__panel ba-settings__panel ba-mapping-panel"
      role="tabpanel"
      aria-labelledby="ba-settings-tab-mapping"
      tabIndex={0}
    >
      <div className="ba-settings__panel-heading">
        <div className="ba-mapping-panel__heading-info">
          <span className="ba-mapping-panel__icon"><UsersRound size={20} aria-hidden="true" /></span>
          <div>
            <h2>Mapping PIC</h2>
            <p>Tentukan PIC Verifikator untuk setiap tahap pada flow.</p>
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
            disabled={loading || Boolean(error)}
            onClick={() => setEditing({})}
          >
            <Plus size={17} aria-hidden="true" />
            Buat Mapping PIC
          </button>
        </div>
      </div>
      <div className="ba-settings__filters">
        <label>
          Type Berita Acara
          <select
            className="form-select"
            value={typeId}
            disabled={loading || Boolean(error)}
            onChange={(event) => {
              setTypeId(event.target.value);
              setFlowId("");
            }}
          >
            <option value="">Semua Type</option>
            {types.map((type) => (
              <option key={type.id} value={String(type.id)}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Flow Verifikasi
          <select
            className="form-select"
            value={flowId}
            disabled={!typeId || loading || Boolean(error)}
            onChange={(event) => setFlowId(event.target.value)}
          >
            <option value="">Semua Flow</option>
            {flows
              .filter((flow) => String(flow.ba_type_id) === typeId)
              .map((flow) => (
                <option key={flow.id} value={String(flow.id)}>
                  {flow.name}
                </option>
              ))}
          </select>
        </label>
      </div>
      <div className="admin-master__table-top">
        <span className="badge rounded-pill text-bg-light border text-dark ba-settings__count">
          <span className="ba-settings__count-icon"><UsersRound size={13} aria-hidden="true" /></span>
          {loading ? "Memuat mapping..." : `${rows.length} mapping`}
        </span>
      </div>
      {error ? (
        <BaPanelError message={error} onRetry={() => setRefresh((value) => value + 1)} />
      ) : (
        <AdminDataGrid rows={rows} columns={columns} isLoading={loading} />
      )}
      {editing !== null && (
        <BaMappingModal
          mapping={editing.id ? editing : null}
          types={types}
          flows={flows}
          roles={roles}
          initialTypeId={typeId}
          initialFlowId={flowId}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setRefresh((value) => value + 1);
            showToast({ message: "Mapping berhasil disimpan.", variant: "success" });
          }}
        />
      )}
      {viewing && (
        <Modal show centered scrollable onHide={() => setViewing(null)}>
          <Modal.Header closeButton>
            <Modal.Title>PIC Verifikator per Step</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p className="ba-mapping-panel__modal-name">{viewing.name}</p>
            {loadingDetail ? (
              <p className="text-muted">Memuat PIC...</p>
            ) : detailError ? (
              <div className="alert alert-danger" role="alert">
                {detailError}
              </div>
            ) : detail && detailSteps.length ? (
                <ol className="ba-mapping-panel__steps">
                  {detailSteps.map((step) => {
                    const assignment = detail.steps.find(
                      (item) => String(item.ba_approval_flow_step_id) === String(step.id),
                    );
                    const user = roles.find((entry) => entry.user_id === assignment?.user_id)?.user;
                    return (
                      <li className="ba-mapping-panel__step" key={step.id}>
                        <span className="ba-mapping-panel__step-number">{step.sequence}</span>
                        <div>
                          <strong>{step.label}</strong>
                          <span>
                            {user?.name ?? assignment?.user_id ?? "Belum ditentukan"} · Verifikator
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : detail ? (
                <p className="text-muted mb-0">
                  Flow ini hanya memiliki step Creator. User yang membuat BA otomatis menjadi
                  Creator.
                </p>
              ) : null}
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setViewing(null)}
            >
              Tutup
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </section>
  );
}
