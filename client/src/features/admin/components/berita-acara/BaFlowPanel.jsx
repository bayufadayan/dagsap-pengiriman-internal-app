import "../../pages/AdminMasterPage.css";
import "./BaFlowPanel.css";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import useToast from "@/components/ui/toast/useToast";
import {
  getBaApprovalFlows,
  setDefaultBaApprovalFlow,
} from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";
import { getBaTypes } from "@/features/admin/api/berita-acara/adminBaTypeApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BaFlowModal from "./BaFlowModal";

export default function BaFlowPanel() {
  const { showToast } = useToast();
  const [flows, setFlows] = useState([]);
  const [types, setTypes] = useState([]);
  const [typeId, setTypeId] = useState("");
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typeError, setTypeError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [selectedFlow, setSelectedFlow] = useState(null);
  const [editing, setEditing] = useState(null);
  const [settingDefault, setSettingDefault] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadTypes() {
      setLoadingTypes(true);
      setTypeError("");
      try {
        const data = await getBaTypes({ signal: controller.signal });
        if (!controller.signal.aborted) setTypes(data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setTypeError(requestError.response?.data?.message ?? "Daftar type gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingTypes(false);
      }
    }
    loadTypes();
    return () => controller.abort();
  }, [refresh]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadFlows() {
      setLoading(true);
      setError("");
      try {
        const data = await getBaApprovalFlows({
          signal: controller.signal,
          params: typeId ? { type_id: typeId } : {},
        });
        if (!controller.signal.aborted) setFlows(data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message ?? "Daftar flow gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadFlows();
    return () => controller.abort();
  }, [refresh, typeId]);

  async function handleSetDefault(flow) {
    setSettingDefault(true);
    try {
      await setDefaultBaApprovalFlow(flow.id);
      setRefresh((value) => value + 1);
      showToast({ message: "Flow default berhasil ditetapkan.", variant: "success" });
    } catch (requestError) {
      showToast({
        message: requestError.response?.data?.message ?? "Flow default gagal ditetapkan.",
        variant: "danger",
      });
    } finally {
      setSettingDefault(false);
    }
  }

  const columns = [
    ...(!typeId
      ? [
          {
            headerName: "Type BA",
            minWidth: 180,
            valueGetter: (params) =>
              types.find((type) => String(type.id) === String(params.data?.ba_type_id))?.name ??
              (loadingTypes ? "Memuat..." : "-"),
          },
        ]
      : []),
    { field: "name", headerName: "Nama Flow", minWidth: 210, flex: 1 },
    {
      headerName: "Jumlah Step",
      minWidth: 160,
      valueGetter: (params) => params.data?.steps?.length ?? 0,
      cellRenderer: (params) =>
        params.data && (
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => setSelectedFlow(params.data)}
            aria-label={`Lihat ${params.value} step ${params.data.name}`}
          >
            {params.value} step
          </button>
        ),
    },
    ...(typeId
      ? [
          {
            headerName: "Default",
            minWidth: 180,
            sortable: false,
            cellRenderer: (params) =>
              params.data &&
              (params.data.is_default ? (
                <span className="d-flex gap-1 align-items-center">
                  <span className="badge text-bg-primary">Default</span>
                  {params.data.status === "draft" && (
                    <span className="badge text-bg-light border text-dark">Draft</span>
                  )}
                </span>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  disabled={settingDefault || loading}
                  onClick={() => handleSetDefault(params.data)}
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

  return (
    <section
      id="ba-settings-panel-flow"
      className="admin-master__panel ba-settings__panel"
      role="tabpanel"
      aria-labelledby="ba-settings-tab-flow"
      tabIndex={0}
    >
      <div className="ba-settings__panel-heading">
        <div>
          <h2>Flow Verifikasi</h2>
          <p>Lihat urutan dan role pada setiap tahap verifikasi.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary ba-settings__add-button"
          onClick={() => setEditing({})}
        >
          <Plus size={17} aria-hidden="true" />
          Buat Flow
        </button>
      </div>

      <div className="ba-settings__filters">
        <label>
          Type Berita Acara
          <select
            className="form-select"
            value={typeId}
            disabled={loadingTypes || Boolean(typeError)}
            onChange={(event) => setTypeId(event.target.value)}
          >
            <option value="">{loadingTypes ? "Memuat type..." : "Semua Type"}</option>
            {types.map((type) => (
              <option key={type.id} value={String(type.id)}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {typeError && (
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">{typeError}</p>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setRefresh((value) => value + 1)}
          >
            Coba lagi
          </button>
        </div>
      )}

      <div className="admin-master__table-top">
        <span>{flows.length} Flow</span>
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
          <p className="mb-2">{error}</p>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setRefresh((value) => value + 1)}
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <AdminDataGrid rows={flows} columns={columns} isLoading={loading} />
      )}

      {editing !== null && (
        <BaFlowModal
          flow={editing.id ? editing : null}
          initialTypeId={typeId}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setRefresh((value) => value + 1);
            showToast({ message: "Flow berhasil disimpan.", variant: "success" });
          }}
        />
      )}

      {selectedFlow && (
        <Modal show centered scrollable onHide={() => setSelectedFlow(null)}>
          <Modal.Header closeButton>
            <Modal.Title>Alur Step</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p className="ba-flow__modal-name">{selectedFlow.name}</p>
            {selectedFlow.steps?.length ? (
              <ol className="ba-flow__steps">
                {selectedFlow.steps.map((step) => (
                  <li className="ba-flow__step" key={step.id}>
                    <span className="ba-flow__step-number">{step.sequence}</span>
                    <div>
                      <strong>{step.label}</strong>
                      <span>
                        {step.role === "creator"
                          ? "Creator"
                          : step.role === "verificator"
                            ? "Verifikator"
                            : step.role}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-muted mb-0">Belum ada step pada flow ini.</p>
            )}
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setSelectedFlow(null)}
            >
              Tutup
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </section>
  );
}
