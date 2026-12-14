import "../../pages/AdminMasterPage.css";
import "./BaFlowPanel.css";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import useToast from "@/components/ui/toast/useToast";
import { getBaApprovalFlows } from "@/features/admin/api/baApprovalFlowApi";
import AdminDataGrid from "@/features/admin/components/AdminDataGrid";

import BaFlowModal from "./BaFlowModal";

export default function BaFlowPanel() {
  const { showToast } = useToast();
  const [flows, setFlows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [selectedFlow, setSelectedFlow] = useState(null);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadFlows() {
      setLoading(true);
      setError("");
      try {
        const data = await getBaApprovalFlows({ signal: controller.signal });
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
  }, [refresh]);

  const columns = [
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
