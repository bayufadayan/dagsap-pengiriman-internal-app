import "./BaTypeFlowModal.css";

import { ArrowLeft, Check, ChevronRight, Pencil, Workflow, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { getBaApprovalFlows, updateBaApprovalFlow } from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";

import BaTypeFlowEditor from "./BaTypeFlowEditor";
import BaTypeFlowMappingPanel from "./BaTypeFlowMappingPanel";
import { getVerifierOrdinal } from "./baTypeFlowSteps";

const statusLabels = { draft: "Draft", active: "Aktif", inactive: "Nonaktif" };
const roleLabels = { creator: "Creator", verificator: "Verifikator" };

function FlowStatus({ status, indicator = false }) {
  if (!status) return null;
  return <span className={`ba-type-flow__status ba-type-flow__status--${status}`}>{indicator && <span className="ba-type-flow__status-dot" aria-hidden="true" />}{statusLabels[status] ?? status}</span>;
}

function TimelineStatus({ status }) {
  if (!status) return null;
  return <div className="ba-type-flow__timeline-status"><FlowStatus status={status} indicator /></div>;
}

function FlowSteps({ steps = [] }) {
  if (!steps.length) return <p className="ba-type-flow__empty">Belum ada step pada flow ini.</p>;
  const orderedSteps = [...steps].sort((a, b) => a.sequence - b.sequence);

  return (
    <ol className="ba-type-flow__steps">
      {orderedSteps.map((step, index) => (
        <li key={step.id} className="ba-type-flow__step">
          <span className="ba-type-flow__number" aria-hidden="true">{step.sequence}</span>
          <div className="ba-type-flow__step-info">
            <strong>{step.label}</strong>
            <span className="ba-type-flow__role-group">
              <span className="ba-type-flow__role">{roleLabels[step.role] ?? step.role}</span>
              {getVerifierOrdinal(orderedSteps, index) && <span className="ba-type-flow__ordinal">{getVerifierOrdinal(orderedSteps, index)}</span>}
            </span>
            {step.position && <span>{step.position}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function FlowName({ flow, isDefault, editing, saving, setSaving, onEdit, onCancel, onSaved }) {
  const [name, setName] = useState(flow.name);
  const [error, setError] = useState("");
  const pencilRef = useRef(null);
  const wasEditing = useRef(false);

  useLayoutEffect(() => {
    if (!editing && wasEditing.current) pencilRef.current?.focus({ preventScroll: true });
    wasEditing.current = editing;
  }, [editing]);

  function startEdit() {
    setName(flow.name);
    setError("");
    onEdit();
  }

  async function saveName(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Nama flow wajib diisi.");
      return;
    }
    if (trimmedName === flow.name) {
      onCancel();
      return;
    }
    setError("");
    setSaving(true);
    try {
      const updated = await updateBaApprovalFlow(flow.id, { name: trimmedName });
      onSaved(updated);
      onCancel();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Nama flow gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ba-type-flow__name-area">
      {isDefault && <p className="ba-type-flow__caption">Default</p>}
      {editing ? (
        <form className="ba-type-flow__name-form" onSubmit={saveName}>
          <input className="form-control form-control-sm" aria-label="Nama Flow" value={name} maxLength={100} required autoFocus disabled={saving} onChange={(event) => setName(event.target.value)} />
          <button type="submit" className="ba-type-flow__icon-button ba-type-flow__icon-button--save" aria-label="Simpan Nama Flow" title="Simpan nama" disabled={saving}><Check size={16} aria-hidden="true" /></button>
          <button type="button" className="ba-type-flow__icon-button ba-type-flow__icon-button--cancel" aria-label="Batal edit Nama Flow" title="Batal" disabled={saving} onClick={onCancel}><X size={16} aria-hidden="true" /></button>
        </form>
      ) : (
        <div className="ba-type-flow__name-display">
          <h3 className="ba-type-flow__flow-name">{flow.name}</h3>
          <button ref={pencilRef} type="button" className="ba-type-flow__icon-button ba-type-flow__name-edit-button" aria-label="Edit Nama Flow" title="Edit nama" disabled={saving} onClick={startEdit}><Pencil size={13} aria-hidden="true" /></button>
        </div>
      )}
      {error && editing && <span className="text-danger small" role="alert">{error}</span>}
    </div>
  );
}

function FlowCard({ flow, isDefault = false, editing, nameEditing, saving, setSaving, onEdit, onNameEdit, onNameCancel, onNameSaved, onCancel, onSaved, onMapping }) {
  return (
    <section className="ba-type-flow__card" aria-label={flow.name}>
      <div className="ba-type-flow__card-header">
        <FlowName flow={flow} isDefault={isDefault} editing={nameEditing} saving={saving} setSaving={setSaving} onEdit={onNameEdit} onCancel={onNameCancel} onSaved={onNameSaved} />
      </div>
      {editing ? (
        <BaTypeFlowEditor flow={flow} statusIndicator={<TimelineStatus status={flow.status} />} saving={saving} setSaving={setSaving} onCancel={onCancel} onSaved={onSaved} />
      ) : (
        <>
          <div className="ba-type-flow__timeline">
            <button
              type="button"
              className="ba-type-flow__edit-button"
              data-edit-flow-id={flow.id}
              aria-label={`Edit alur ${flow.name}`}
              title="Edit alur"
              disabled={saving}
              onClick={() => onEdit(flow)}
            >
              <Pencil size={16} aria-hidden="true" />
            </button>
            <FlowSteps steps={flow.steps} />
            <TimelineStatus status={flow.status} />
          </div>
          <div className="ba-type-flow__mapping-action">
            <button type="button" className="btn btn-sm btn-outline-primary" data-mapping-flow-id={flow.id} disabled={nameEditing || saving} onClick={() => onMapping(flow)}>
              Lihat Mapping
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default function BaTypeFlowModal({ type, onClose }) {
  const [flows, setFlows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [nameEditingId, setNameEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [notice, setNotice] = useState("");
  const [mappingFlow, setMappingFlow] = useState(null);
  const bodyRef = useRef(null);
  const detailTitleRef = useRef(null);
  const previousId = useRef(null);
  const overviewScroll = useRef(0);
  const editScroll = useRef(0);
  const previousEditId = useRef(null);
  const defaultFlow = flows.find((flow) => flow.is_default);
  const otherFlows = flows.filter((flow) => !flow.is_default);
  const selectedFlow = flows.find((flow) => String(flow.id) === selectedId);

  useEffect(() => {
    const controller = new AbortController();
    async function loadFlows() {
      setLoading(true);
      setError("");
      try {
        const data = await getBaApprovalFlows({
          signal: controller.signal,
          params: { type_id: type.id },
        });
        if (!Array.isArray(data)) throw new Error("Respons daftar flow tidak valid.");
        if (!controller.signal.aborted) setFlows(data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message ?? "Flow gagal dimuat. Coba lagi.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadFlows();
    return () => controller.abort();
  }, [type.id, refresh]);

  useLayoutEffect(() => {
    if (selectedId) {
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
      detailTitleRef.current?.focus({ preventScroll: true });
    } else if (previousId.current) {
      bodyRef.current?.querySelector(`[data-flow-id="${previousId.current}"]`)?.focus({ preventScroll: true });
      if (bodyRef.current) bodyRef.current.scrollTop = overviewScroll.current;
    }
    previousId.current = selectedId;
  }, [selectedId]);

  useLayoutEffect(() => {
    if (!editingId && previousEditId.current) {
      bodyRef.current?.querySelector(`[data-edit-flow-id="${previousEditId.current}"]`)?.focus({ preventScroll: true });
      if (bodyRef.current) bodyRef.current.scrollTop = editScroll.current;
    }
    previousEditId.current = editingId;
  }, [editingId]);

  function openFlow(flow) {
    setMappingFlow(null);
    overviewScroll.current = bodyRef.current?.scrollTop ?? 0;
    setSelectedId(String(flow.id));
  }

  function editFlow(flow) {
    setMappingFlow(null);
    editScroll.current = bodyRef.current?.scrollTop ?? 0;
    setNotice("");
    setEditingId(String(flow.id));
  }

  function cancelEdit() {
    setConfirmClose(false);
    setEditingId(null);
  }

  function requestClose() {
    if (saving) return;
    if (editingId || nameEditingId) setConfirmClose(true);
    else onClose();
  }

  function updateFlow(updated) {
    if (updated?.id) {
      setFlows((current) => current.map((flow) => String(flow.id) === String(updated.id) ? updated : flow));
    } else {
      setRefresh((value) => value + 1);
    }
    setNotice("Flow berhasil disimpan.");
  }

  function handleSaved(updated) {
    updateFlow(updated);
    cancelEdit();
  }

  function renderFlowCard(flow, isDefault = false) {
    return (
      <FlowCard
        flow={flow}
        isDefault={isDefault}
        editing={String(flow.id) === editingId}
        nameEditing={String(flow.id) === nameEditingId}
        saving={saving}
        setSaving={setSaving}
        onEdit={editFlow}
        onNameEdit={() => { setNotice(""); setNameEditingId(String(flow.id)); }}
        onNameCancel={() => setNameEditingId(null)}
        onNameSaved={updateFlow}
        onCancel={cancelEdit}
        onSaved={handleSaved}
        onMapping={setMappingFlow}
      />
    );
  }

  function closeMapping() {
    const flowId = mappingFlow.id;
    setMappingFlow(null);
    requestAnimationFrame(() => bodyRef.current?.querySelector(`[data-mapping-flow-id="${flowId}"]`)?.focus());
  }

  return (
    <Modal show centered scrollable size="lg" dialogClassName={`ba-type-flow-dialog${mappingFlow ? " ba-type-flow-dialog--mapping" : ""}`} onHide={requestClose} aria-labelledby="ba-type-flow-title">
      <Modal.Header closeButton={!saving}>
        <Modal.Title id="ba-type-flow-title" className="ba-type-flow__title">
          <Workflow size={20} aria-hidden="true" /> Lihat Flow · {type.name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className={`ba-type-flow__body${mappingFlow ? " ba-type-flow__body--mapping" : ""}`}>
        <div className="ba-type-flow__layout">
        <div ref={bodyRef} className="ba-type-flow__main scrollbar-thin-y">
        {confirmClose && (
          <div className="alert alert-warning" role="alert">
            <p className="mb-2">Tutup modal dan buang perubahan Flow?</p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmClose(false)}>Lanjut Edit</button>
              <button type="button" className="btn btn-sm btn-danger" onClick={onClose}>Buang dan Tutup</button>
            </div>
          </div>
        )}
        {notice && <p className="ba-type-flow__notice" role="status">{notice}</p>}
        {loading ? (
          <p className="ba-type-flow__empty" role="status">Memuat flow...</p>
        ) : error ? (
          <div className="alert alert-danger mb-0" role="alert">
            <p className="mb-2">{error}</p>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setRefresh((value) => value + 1)}>
              Coba Lagi
            </button>
          </div>
        ) : selectedFlow ? (
          <div className="ba-type-flow__view">
            <button type="button" className="ba-type-flow__back" disabled={Boolean(editingId || nameEditingId)} onClick={() => setSelectedId(null)}>
              <ArrowLeft size={16} aria-hidden="true" /> Kembali ke {defaultFlow ? "Flow Default" : "daftar Flow"}
            </button>
            <div ref={detailTitleRef} tabIndex={-1}>
              {renderFlowCard(selectedFlow)}
            </div>
          </div>
        ) : (
          <div className="ba-type-flow__view">
            <h3 className="ba-type-flow__heading">Daftar Flow</h3>
            {defaultFlow ? (
              renderFlowCard(defaultFlow, true)
            ) : (
              <p className="ba-type-flow__empty">{flows.length ? "Belum ada Flow Default." : "Belum ada flow untuk tipe ini."}</p>
            )}
            {otherFlows.length > 0 && (
              <section className="ba-type-flow__section" aria-label={defaultFlow ? "Flow Lainnya" : "Flow tersedia"}>
                <h3>{defaultFlow ? "Flow Lainnya" : "Flow tersedia"}</h3>
                <div className="ba-type-flow__table-wrap">
                  <table className="ba-type-flow__table">
                    <thead><tr><th scope="col">No.</th><th scope="col">Nama Flow</th><th scope="col">Step</th><th scope="col">Status</th><th scope="col"><span className="visually-hidden">Aksi</span></th></tr></thead>
                    <tbody>
                      {otherFlows.map((flow, index) => (
                        <tr key={flow.id}>
                          <td>{index + 1}</td>
                          <td>{flow.name}</td>
                          <td>{flow.steps?.length ?? 0} step</td>
                          <td><FlowStatus status={flow.status} /></td>
                          <td>
                            <button
                              type="button"
                              className="ba-type-flow__item"
                              data-flow-id={flow.id}
                              aria-label={`Lihat ${flow.name}`}
                              disabled={Boolean(editingId || nameEditingId)}
                              onClick={() => openFlow(flow)}
                            >
                              <ChevronRight size={17} aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
        </div>
        {mappingFlow && <BaTypeFlowMappingPanel key={mappingFlow.id} flow={mappingFlow} onClose={closeMapping} />}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={requestClose}>Tutup</button>
      </Modal.Footer>
    </Modal>
  );
}
