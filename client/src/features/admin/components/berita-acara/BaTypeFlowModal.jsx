import "./BaTypeFlowModal.css";

import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Pencil,
  Plus,
  Star,
  TriangleAlert,
  UsersRound,
  Workflow,
  X,
} from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ToastContainer } from "react-bootstrap";
import Modal from "react-bootstrap/Modal";

import GlobalToast from "@/components/ui/toast/GlobalToast";
import {
  createBaApprovalFlow,
  getBaApprovalFlows,
  setDefaultBaApprovalFlow,
  updateBaApprovalFlow,
} from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";

import BaTypeDefaultConfirmation, { DefaultSelectionPreview } from "./BaTypeDefaultConfirmation";
import BaTypeFlowEditor from "./BaTypeFlowEditor";
import BaTypeFlowMappingPanel from "./BaTypeFlowMappingPanel";
import { getVerifierOrdinal } from "./baTypeFlowSteps";

const statusLabels = { draft: "Draft", active: "Aktif", inactive: "Nonaktif" };
const roleLabels = { creator: "Creator", verificator: "Verifikator" };

function FlowStatus({ status, indicator = false }) {
  if (!status) return null;
  return (
    <span className={`ba-type-flow__status ba-type-flow__status--${status}`}>
      {indicator && <span className="ba-type-flow__status-dot" aria-hidden="true" />}
      {statusLabels[status] ?? status}
    </span>
  );
}

function FlowStatusPicker({ status, hasActiveMapping, disabled, onChange, onError, label = "Ubah status Flow" }) {
  const [pendingStatus, setPendingStatus] = useState(null);
  const [error, setError] = useState("");

  async function changeStatus(nextStatus) {
    if (nextStatus === status || disabled) return;
    setError("");
    onError?.("");
    setPendingStatus(nextStatus);
    try {
      await onChange(nextStatus);
    } catch (requestError) {
      const message = requestError.response?.data?.message ?? "Status Flow gagal disimpan. Coba lagi.";
      if (onError) onError(message);
      else setError(message);
    } finally {
      setPendingStatus(null);
    }
  }

  if (!status) return null;
  const shownStatus = pendingStatus ?? status;
  return (
    <>
      <div className="ba-type-flow__status-picker">
        <span aria-hidden="true" className={`ba-type-flow__status ba-type-flow__status--${shownStatus}`}>
          <span className="ba-type-flow__status-dot" />
          {statusLabels[shownStatus]}
          <ChevronDown size={12} />
        </span>
        <select
          aria-label={label}
          value={shownStatus}
          disabled={disabled || Boolean(pendingStatus)}
          onChange={(event) => changeStatus(event.target.value)}
        >
          <option value="draft">Draft</option>
          <option value="active" disabled={!hasActiveMapping}>
            {hasActiveMapping ? "Aktif" : "Aktif (perlu Mapping Default Aktif)"}
          </option>
          <option value="inactive">Nonaktif</option>
        </select>
      </div>
      {error && <div className="text-danger small" role="alert">{error}</div>}
    </>
  );
}

function TimelineStatus({ status, editable = false, lockedDefault = false, ...pickerProps }) {
  if (!status) return null;
  return (
    <div className="ba-type-flow__timeline-status">
      {editable ? (
        <FlowStatusPicker status={status} {...pickerProps} />
      ) : (
        <span title={lockedDefault ? "Ganti Flow Default terlebih dahulu untuk mengubah status." : undefined}>
          <FlowStatus status={status} indicator />
        </span>
      )}
    </div>
  );
}

function EmptyDefaultFlow() {
  return (
    <div className="ba-type-flow__empty-illustration">
      <svg
        className="ba-type-flow__empty-icon"
        viewBox="0 0 148 80"
        aria-hidden="true"
        focusable="false"
      >
        <ellipse cx="74" cy="70" rx="47" ry="5" fill="#d6e5f5" />
        <path d="M38 37 H51 M97 37 H110" stroke="#8eb6e1" strokeWidth="2" strokeDasharray="3 3" />
        <rect x="8" y="26" width="31" height="26" rx="8" fill="#c8dcf2" />
        <rect x="8" y="23" width="31" height="26" rx="8" fill="#fff" stroke="#a2c1e2" />
        <path d="M17 33 H29 M17 38 H25" stroke="#5687bd" strokeWidth="2" strokeLinecap="round" />
        <rect x="52" y="12" width="44" height="53" rx="9" fill="#b8d1ed" />
        <rect x="52" y="8" width="44" height="53" rx="9" fill="#fff" stroke="#8eb6e1" />
        <rect x="60" y="16" width="15" height="12" rx="3" fill="#dceafb" />
        <path
          d="M61 36 H86 M61 42 H86 M61 48 H77"
          stroke="#8eb6e1"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="120" cy="38" r="15" fill="#c8dcf2" />
        <circle cx="120" cy="35" r="15" fill="#fff" stroke="#a2c1e2" />
        <path
          d="m113 35 5 5 9-10"
          fill="none"
          stroke="#5687bd"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="ba-type-flow__empty-title">Flow default belum di setel</p>
      <p className="ba-type-flow__empty-description">
        Pilih flow utama yang akan digunakan untuk tipe BA ini.
      </p>
      <button type="button" className="ba-type-flow__choose-flow">
        Pilih Flow
      </button>
    </div>
  );
}

function EmptyFlowList({ onAdd, disabled }) {
  return (
    <button
      type="button"
      className="ba-type-flow__empty-list-button"
      aria-label="Tambah Flow"
      title="Tambah Flow"
      disabled={disabled}
      onClick={onAdd}
    >
      <span className="ba-type-flow__empty-list-art" aria-hidden="true">
        <svg viewBox="0 0 128 88" focusable="false">
          <rect
            x="38"
            y="10"
            width="65"
            height="65"
            rx="9"
            transform="rotate(12 70 42)"
            fill="none"
            stroke="#a9c3df"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <g transform="rotate(-9 58 41)">
            <rect x="25" y="10" width="65" height="65" rx="9" fill="#dceafb" />
            <rect
              x="25"
              y="7"
              width="65"
              height="65"
              rx="9"
              fill="#f4f8fd"
              stroke="#a9c3df"
              strokeWidth="1.5"
            />
            <path
              d="M46 27 H56 V35 H67 M56 35 V44"
              fill="none"
              stroke="#5687bd"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <rect x="39" y="23" width="9" height="8" rx="2" fill="#dceafb" stroke="#5687bd" />
            <rect x="67" y="31" width="9" height="8" rx="2" fill="#dceafb" stroke="#5687bd" />
            <rect x="52" y="44" width="9" height="8" rx="2" fill="#dceafb" stroke="#5687bd" />
          </g>
        </svg>
        <span className="ba-type-flow__empty-list-plus">
          <Plus size={16} />
        </span>
      </span>
      <span>Tambah Flow</span>
    </button>
  );
}

function NewFlowRow({ typeId, number, saving, setSaving, onCancel, onCreated, onDirtyChange }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function createFlow() {
    if (!name.trim()) {
      setError("Nama flow wajib diisi.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const flow = await createBaApprovalFlow({
        ba_type_id: typeId,
        name: name.trim(),
        status: "draft",
        steps: [{ sequence: 1, label: "Creator", role: "creator", position: "" }],
      });
      onCreated(flow);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Flow gagal dibuat. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr className="ba-type-flow__new-row">
      <td>{number}</td>
      <td>
        <input
          className="form-control form-control-sm"
          aria-label="Nama flow baru"
          placeholder="Nama flow"
          value={name}
          maxLength={100}
          disabled={saving}
          autoFocus
          onChange={(event) => {
            setName(event.target.value);
            onDirtyChange(Boolean(event.target.value.trim()));
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              createFlow();
            }
          }}
        />
        {error && (
          <span className="text-danger small" role="alert">
            {error}
          </span>
        )}
      </td>
      <td>1 step</td>
      <td><FlowStatus status="draft" indicator /></td>
      <td>
        <div className="ba-type-flow__row-actions">
          <button
            type="button"
            className="ba-type-flow__item ba-type-flow__row-save"
            aria-label="Simpan flow baru"
            title="Simpan"
            disabled={saving}
            onClick={createFlow}
          >
            <Check size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ba-type-flow__item"
            aria-label="Batal buat flow"
            title="Batal"
            disabled={saving}
            onClick={onCancel}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function FlowSteps({ steps = [] }) {
  if (!steps.length) return <p className="ba-type-flow__empty">Belum ada step pada flow ini.</p>;
  const orderedSteps = [...steps].sort((a, b) => a.sequence - b.sequence);

  return (
    <ol className="ba-type-flow__steps">
      {orderedSteps.map((step, index) => (
        <li key={step.id} className="ba-type-flow__step">
          <span className="ba-type-flow__number" aria-hidden="true">
            {step.sequence}
          </span>
          <div className="ba-type-flow__step-info">
            <strong>{step.label}</strong>
            <span className="ba-type-flow__role-group">
              <span className="ba-type-flow__role">{roleLabels[step.role] ?? step.role}</span>
              {getVerifierOrdinal(orderedSteps, index) && (
                <span className="ba-type-flow__ordinal">
                  {getVerifierOrdinal(orderedSteps, index)}
                </span>
              )}
            </span>
            {step.position && <span>{step.position}</span>}
            {step.role === "verificator" && (
              <span className="ba-type-flow__permission-summary">
                {["Setujui", ...(step.can_request_revision ? ["Revisi"] : []), ...(step.can_reject !== false ? ["Tolak"] : [])].join(" · ")}
              </span>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function FlowName({
  flow,
  isDefault,
  editing,
  saving,
  locked,
  setSaving,
  onEdit,
  onCancel,
  onSaved,
  onDirtyChange,
}) {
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
      setError(requestError.response?.data?.message ?? "Flow gagal disimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ba-type-flow__name-area">
      {isDefault && <p className="ba-type-flow__caption">Default flow</p>}
      {editing ? (
        <form className="ba-type-flow__name-form" onSubmit={saveName}>
          <input
            className="form-control form-control-sm"
            aria-label="Nama Flow"
            value={name}
            maxLength={100}
            required
            autoFocus
            disabled={saving}
            onChange={(event) => {
              setName(event.target.value);
              onDirtyChange(event.target.value.trim() !== flow.name);
            }}
          />
          <button
            type="submit"
            className="ba-type-flow__icon-button ba-type-flow__icon-button--save"
            aria-label="Simpan Flow"
            title="Simpan"
            disabled={saving}
          >
            <Check size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ba-type-flow__icon-button ba-type-flow__icon-button--cancel"
            aria-label="Batal edit Flow"
            title="Batal"
            disabled={saving}
            onClick={onCancel}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      ) : (
        <div className="ba-type-flow__name-display">
          <h3 className="ba-type-flow__flow-name">{flow.name}</h3>
          <button
            ref={pencilRef}
            type="button"
            className="ba-type-flow__icon-button ba-type-flow__name-edit-button"
            aria-label="Edit nama Flow"
            title="Edit nama"
            disabled={saving || locked}
            onClick={startEdit}
          >
            <Pencil size={13} aria-hidden="true" />
          </button>
        </div>
      )}
      {error && editing && (
        <span className="text-danger small" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function FlowCard({
  flow,
  isDefault = false,
  editing,
  nameEditing,
  saving,
  confirmation,
  closing,
  setSaving,
  onEdit,
  onNameEdit,
  onNameCancel,
  onNameSaved,
  onStatusChange,
  onNameDirtyChange,
  onFlowDirtyChange,
  onCancel,
  onSaved,
  onMapping,
  mappingOpen,
}) {
  const [statusError, setStatusError] = useState("");

  return (
    <section className="ba-type-flow__card" aria-label={flow.name}>
      <div className="ba-type-flow__card-header">
        <FlowName
          flow={flow}
          isDefault={isDefault}
          editing={nameEditing}
          saving={saving}
          locked={Boolean(confirmation) || editing}
          setSaving={setSaving}
          onEdit={onNameEdit}
          onCancel={onNameCancel}
          onSaved={onNameSaved}
          onDirtyChange={onNameDirtyChange}
        />
      </div>
      {editing ? (
        <BaTypeFlowEditor
          flow={flow}
          statusIndicator={<TimelineStatus status={flow.status} />}
          saving={saving}
          setSaving={setSaving}
          onCancel={onCancel}
          onSaved={onSaved}
          onDirtyChange={onFlowDirtyChange}
        />
      ) : (
        <>
          <DefaultSelectionPreview confirmation={confirmation} closing={closing}>
            <div
              className="ba-type-flow__timeline-scroll scrollbar-thin-x"
              role="region"
              aria-label="Alur flow"
              tabIndex={0}
            >
              <div className="ba-type-flow__timeline">
                <button
                  type="button"
                  className="ba-type-flow__edit-button"
                  data-edit-flow-id={flow.id}
                  aria-label={`Edit alur ${flow.name}`}
                  title="Edit alur"
                  disabled={saving || nameEditing}
                  onClick={() => onEdit(flow)}
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <FlowSteps steps={flow.steps} />
                <TimelineStatus
                  status={flow.status}
                  editable={!flow.is_default}
                  lockedDefault={flow.is_default}
                  disabled={saving || nameEditing || Boolean(confirmation)}
                  hasActiveMapping={flow.default_mapping_status === "active"}
                  onChange={(status) => onStatusChange(flow, status)}
                  onError={setStatusError}
                />
              </div>
            </div>
          </DefaultSelectionPreview>
          {statusError && <p className="text-danger small mb-0" role="alert">{statusError}</p>}
          {onMapping && <div className="ba-type-flow__mapping-action">
            <button
              type="button"
              className="ba-type-flow__mapping-button"
              data-mapping-flow-id={flow.id}
              aria-expanded={mappingOpen}
              aria-controls={mappingOpen ? "ba-type-flow-mapping-panel" : undefined}
              disabled={nameEditing || saving || Boolean(confirmation)}
              onClick={() => onMapping(flow)}
            >
              <span className="ba-type-flow__mapping-button-icon">
                <UsersRound size={15} aria-hidden="true" />
              </span>
              {mappingOpen ? "Tutup Mapping" : "Lihat Mapping"}
              <ChevronRight
                className="ba-type-flow__mapping-button-chevron"
                size={14}
                aria-hidden="true"
              />
            </button>
          </div>}
        </>
      )}
    </section>
  );
}

function CloseFlowConfirmation({ onContinue, onDiscard }) {
  const titleId = useId();
  const descriptionId = useId();
  const continueRef = useRef(null);
  const discardRef = useRef(null);

  useLayoutEffect(() => {
    continueRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      className="ba-type-flow__close-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onContinue();
        } else if (event.key === "Tab") {
          if (event.shiftKey && document.activeElement === discardRef.current) {
            event.preventDefault();
            continueRef.current?.focus();
          } else if (!event.shiftKey && document.activeElement === continueRef.current) {
            event.preventDefault();
            discardRef.current?.focus();
          }
        }
      }}
    >
      <div className="ba-type-flow__close-panel">
        <span className="ba-type-flow__close-icon"><TriangleAlert size={21} aria-hidden="true" /></span>
        <h3 id={titleId}>Perubahan belum disimpan</h3>
        <p id={descriptionId}>Perubahan Flow akan hilang jika modal ditutup.</p>
        <div className="ba-type-flow__close-actions">
          <button ref={discardRef} type="button" className="ba-type-flow__close-discard" onClick={onDiscard}>
            Buang perubahan
          </button>
          <button ref={continueRef} type="button" className="ba-type-flow__close-continue" onClick={onContinue}>
            Lanjut edit
          </button>
        </div>
      </div>
    </div>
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
  const [creatingFlow, setCreatingFlow] = useState(false);
  const [pendingDefault, setPendingDefault] = useState(null);
  const [defaultClosing, setDefaultClosing] = useState(false);
  const [defaultError, setDefaultError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [flowDirty, setFlowDirty] = useState(false);
  const [nameDirty, setNameDirty] = useState(false);
  const [newFlowDirty, setNewFlowDirty] = useState(false);
  const closeTriggerRef = useRef(null);
  const wasConfirmingClose = useRef(false);
  const [notice, setNotice] = useState(null);
  const noticeId = useRef(0);
  const [mappingFlow, setMappingFlow] = useState(null);
  const [mappingEditing, setMappingEditing] = useState(false);
  const [mappingBusy, setMappingBusy] = useState(false);
  const bodyRef = useRef(null);
  const defaultTriggerRef = useRef(null);
  const detailTitleRef = useRef(null);
  const previousId = useRef(null);
  const overviewScroll = useRef(0);
  const editScroll = useRef(0);
  const previousEditId = useRef(null);
  const defaultFlow = flows.find((flow) => flow.is_default);
  const otherFlows = flows.filter((flow) => !flow.is_default);
  const selectedFlow = flows.find((flow) => String(flow.id) === selectedId);

  useLayoutEffect(() => {
    if (!confirmClose && wasConfirmingClose.current) {
      closeTriggerRef.current?.focus({ preventScroll: true });
    }
    wasConfirmingClose.current = confirmClose;
  }, [confirmClose]);

  function showNotice(message) {
    noticeId.current += 1;
    setNotice({ id: noticeId.current, message, variant: "success" });
  }

  function dismissNotice(id) {
    setNotice((current) => current?.id === id ? null : current);
  }

  useLayoutEffect(() => {
    if (!pendingDefault) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bodyRef.current?.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
  }, [pendingDefault]);

  useEffect(() => {
    if (!defaultClosing) return undefined;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220;
    const timeout = window.setTimeout(() => {
      setPendingDefault(null);
      setDefaultError("");
      setDefaultClosing(false);
      requestAnimationFrame(() => {
        const trigger = defaultTriggerRef.current;
        if (trigger?.isConnected) trigger.focus({ preventScroll: true });
        else
          bodyRef.current?.querySelector(".ba-type-flow__heading")?.focus({ preventScroll: true });
      });
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [defaultClosing]);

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
      bodyRef.current
        ?.querySelector(`[data-flow-id="${previousId.current}"]`)
        ?.focus({ preventScroll: true });
      if (bodyRef.current) bodyRef.current.scrollTop = overviewScroll.current;
    }
    previousId.current = selectedId;
  }, [selectedId]);

  useLayoutEffect(() => {
    if (!editingId && previousEditId.current) {
      bodyRef.current
        ?.querySelector(`[data-edit-flow-id="${previousEditId.current}"]`)
        ?.focus({ preventScroll: true });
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
    editScroll.current = bodyRef.current?.scrollTop ?? 0;
    setEditingId(String(flow.id));
  }

  function cancelEdit() {
    setConfirmClose(false);
    setEditingId(null);
    setFlowDirty(false);
  }

  function requestClose() {
    if (saving || mappingEditing || mappingBusy || confirmClose) return;
    if (pendingDefault) {
      closeDefaultDialog();
      return;
    }
    if (flowDirty || nameDirty || newFlowDirty) {
      closeTriggerRef.current = document.activeElement;
      setConfirmClose(true);
    } else onClose();
  }

  function updateFlow(updated) {
    if (updated?.id) {
      setFlows((current) =>
        current.map((flow) => (String(flow.id) === String(updated.id) ? updated : flow)),
      );
      setMappingFlow((current) =>
        current && String(current.id) === String(updated.id) ? updated : current,
      );
    } else {
      setRefresh((value) => value + 1);
    }
    showNotice("Flow berhasil disimpan.");
  }

  function handleSaved(updated) {
    updateFlow(updated);
    cancelEdit();
  }

  async function saveFlowStatus(flow, status) {
    setSaving(true);
    try {
      const updated = await updateBaApprovalFlow(flow.id, { status });
      updateFlow(updated);
    } finally {
      setSaving(false);
    }
  }

  function updateDefaultMapping(flowId) {
    const update = (flow) => String(flow.id) === String(flowId) ? {
      ...flow,
      status: flow.status === "draft" && !flow.default_mapping_status ? "active" : flow.status,
      default_mapping_status: "active",
    } : flow;
    setFlows((current) => current.map(update));
    setMappingFlow((current) => current ? update(current) : current);
  }

  function handleCreated(flow) {
    if (flow?.id) setFlows((current) => [...current, flow]);
    else setRefresh((value) => value + 1);
    setCreatingFlow(false);
    setNewFlowDirty(false);
    showNotice("Flow berhasil dibuat.");
  }

  function closeDefaultDialog() {
    setDefaultClosing(true);
  }

  async function confirmDefault() {
    if (!pendingDefault || saving || defaultClosing) return;
    setSaving(true);
    setDefaultError("");
    try {
      const updated = await setDefaultBaApprovalFlow(pendingDefault.id);
      if (updated?.id) {
        setFlows((current) =>
          current.map((flow) =>
            String(flow.id) === String(updated.id)
              ? updated
              : flow.is_default
                ? { ...flow, is_default: false }
                : flow,
          ),
        );
      } else {
        setRefresh((value) => value + 1);
      }
      closeDefaultDialog();
      showNotice("Flow default berhasil diganti.");
    } catch (requestError) {
      setDefaultError(
        requestError.response?.data?.message ?? "Flow default gagal diganti. Coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  }

  function renderDefaultConfirmation() {
    return (
      pendingDefault && (
        <BaTypeDefaultConfirmation
          title="Jadikan flow ini default?"
          description={<>Flow <strong>{pendingDefault.name}</strong> akan menjadi flow default.</>}
          sequenceLabel={`Alur (${pendingDefault.steps?.length ?? 0} Langkah):`}
          items={[...(pendingDefault.steps ?? [])].sort((a, b) => a.sequence - b.sequence).map((step) => ({
            id: step.id,
            label: roleLabels[step.role] ?? step.role,
          }))}
          saving={saving}
          closing={defaultClosing}
          error={defaultError}
          onCancel={closeDefaultDialog}
          onConfirm={confirmDefault}
        />
      )
    );
  }

  function renderFlowCard(flow, isDefault = false, inlineMapping = false) {
    return (
      <FlowCard
        flow={flow}
        isDefault={isDefault}
        editing={String(flow.id) === editingId}
        nameEditing={String(flow.id) === nameEditingId}
        saving={saving}
        confirmation={isDefault ? renderDefaultConfirmation() : null}
        closing={isDefault && defaultClosing}
        setSaving={setSaving}
        onEdit={editFlow}
        onNameEdit={() => {
          setNameDirty(false);
          setNameEditingId(String(flow.id));
        }}
        onNameCancel={() => {
          setNameEditingId(null);
          setNameDirty(false);
        }}
        onNameDirtyChange={setNameDirty}
        onFlowDirtyChange={setFlowDirty}
        onNameSaved={updateFlow}
        onStatusChange={saveFlowStatus}
        onCancel={cancelEdit}
        onSaved={handleSaved}
        mappingOpen={String(mappingFlow?.id) === String(flow.id)}
        onMapping={inlineMapping ? undefined : (target) => {
          if (String(mappingFlow?.id) === String(target.id)) closeMapping();
          else setMappingFlow(target);
        }}
      />
    );
  }

  function closeMapping() {
    const flowId = mappingFlow.id;
    setMappingFlow(null);
    requestAnimationFrame(() => {
      const trigger = bodyRef.current?.querySelector(`[data-mapping-flow-id="${flowId}"]`);
      (trigger ?? bodyRef.current?.querySelector('[aria-label="Label step 1"]'))?.focus();
    });
  }

  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      dialogClassName={`ba-type-flow-dialog${mappingFlow ? " ba-type-flow-dialog--mapping" : ""}`}
      onHide={requestClose}
      aria-labelledby="ba-type-flow-title"
    >
      <Modal.Header inert={confirmClose || undefined} closeButton={!saving && !pendingDefault && !mappingEditing && !mappingBusy}>
        <Modal.Title id="ba-type-flow-title" className="ba-type-flow__title">
          <Workflow size={20} aria-hidden="true" /> Lihat Flow · {type.name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body
        className={`ba-type-flow__body${mappingFlow ? " ba-type-flow__body--mapping" : ""}`}
        inert={confirmClose || undefined}
      >
        <div className="ba-type-flow__layout">
          <div ref={bodyRef} className="ba-type-flow__main scrollbar-thin-y" inert={Boolean(mappingFlow && (mappingEditing || mappingBusy)) || undefined}>
            {loading ? (
              <p className="ba-type-flow__empty" role="status">
                Memuat flow...
              </p>
            ) : error ? (
              <div className="alert alert-danger mb-0" role="alert">
                <p className="mb-2">{error}</p>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => setRefresh((value) => value + 1)}
                >
                  Coba Lagi
                </button>
              </div>
            ) : selectedFlow ? (
              <div className="ba-type-flow__view">
                <div className="ba-type-flow__flow-detail" inert={mappingEditing || mappingBusy || undefined}>
                <button
                  type="button"
                  className="ba-type-flow__back"
                  disabled={Boolean(editingId || nameEditingId)}
                  onClick={() => setSelectedId(null)}
                >
                  <ArrowLeft size={16} aria-hidden="true" /> Kembali ke{" "}
                  {defaultFlow ? "Flow Default" : "daftar Flow"}
                </button>
                <div ref={detailTitleRef} tabIndex={-1}>
                  {renderFlowCard(selectedFlow, false, true)}
                </div>
                </div>
                <BaTypeFlowMappingPanel
                  key={selectedFlow.id}
                  flow={selectedFlow}
                  inline
                  editing={mappingEditing}
                  flowEditing={Boolean(editingId || nameEditingId)}
                  onEditingChange={setMappingEditing}
                  onBusyChange={setMappingBusy}
                  onDefaultMappingChanged={updateDefaultMapping}
                  onNotice={showNotice}
                />
              </div>
            ) : (
              <div className="ba-type-flow__view">
                {defaultFlow ? (
                  renderFlowCard(defaultFlow, true)
                ) : (
                  <section className="ba-type-flow__card" aria-label="Default">
                    <p className="ba-type-flow__caption">Default</p>
                    <DefaultSelectionPreview
                      confirmation={renderDefaultConfirmation()}
                      closing={defaultClosing}
                    >
                      <div className="ba-type-flow__timeline ba-type-flow__timeline--empty">
                        <EmptyDefaultFlow />
                      </div>
                    </DefaultSelectionPreview>
                  </section>
                )}
                {
                  <section
                    className={`ba-type-flow__section${editingId || nameEditingId ? " ba-type-flow__section--locked" : ""}`}
                    aria-label={defaultFlow ? "Flow Lainnya" : "Flow tersedia"}
                  >
                    <div className="ba-type-flow__table-wrap">
                      <div className="ba-type-flow__section-heading">
                        <h3>{defaultFlow ? "Flow Lainnya" : "Flow tersedia"}</h3>
                        <button
                          type="button"
                          className="ba-type-flow__create-link"
                          disabled={
                            creatingFlow ||
                            Boolean(editingId || nameEditingId || pendingDefault) ||
                            saving
                          }
                          onClick={() => {
                            setCreatingFlow(true);
                          }}
                        >
                          <Plus size={14} aria-hidden="true" /> Buat flow baru
                        </button>
                      </div>
                      <table className="ba-type-flow__table">
                        <thead>
                          <tr>
                            <th scope="col">No.</th>
                            <th scope="col">Nama Flow</th>
                            <th scope="col">Step</th>
                            <th scope="col">Status</th>
                            <th scope="col" className="ba-type-flow__actions-heading">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {creatingFlow && (
                            <NewFlowRow
                              typeId={type.id}
                              number={otherFlows.length + 1}
                              saving={saving}
                              setSaving={setSaving}
                              onCancel={() => {
                                setCreatingFlow(false);
                                setNewFlowDirty(false);
                              }}
                              onCreated={handleCreated}
                              onDirtyChange={setNewFlowDirty}
                            />
                          )}
                          {otherFlows.map((flow, index) => (
                            <tr key={flow.id}>
                              <td>{index + 1}</td>
                              <td>{flow.name}</td>
                              <td>{flow.steps?.length ?? 0} step</td>
                              <td>
                                <FlowStatusPicker
                                  status={flow.status}
                                  hasActiveMapping={flow.default_mapping_status === "active"}
                                  disabled={Boolean(editingId || nameEditingId || creatingFlow || pendingDefault || saving)}
                                  label={`Ubah status Flow ${flow.name}`}
                                  onChange={(status) => saveFlowStatus(flow, status)}
                                />
                              </td>
                              <td>
                                <div className="ba-type-flow__row-actions">
                                  <button
                                    type="button"
                                    className="ba-type-flow__item ba-type-flow__view-action"
                                    data-flow-id={flow.id}
                                    aria-label={`Lihat ${flow.name}`}
                                    disabled={Boolean(
                                      editingId || nameEditingId || creatingFlow || pendingDefault || saving,
                                    )}
                                    onClick={() => openFlow(flow)}
                                  >
                                    Lihat <ChevronRight size={14} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    className="ba-type-flow__default-action"
                                    aria-label={`Set Default ${flow.name}`}
                                    title={flow.status !== "active" || flow.default_mapping_status !== "active"
                                      ? "Flow dan mapping default harus Aktif" : "Set Default"}
                                    disabled={
                                      Boolean(
                                        editingId ||
                                        nameEditingId ||
                                        creatingFlow ||
                                        pendingDefault,
                                      ) || saving || flow.status !== "active" || flow.default_mapping_status !== "active"
                                    }
                                    onClick={(event) => {
                                      defaultTriggerRef.current = event.currentTarget;
                                      setDefaultError("");
                                      setPendingDefault(flow);
                                    }}
                                  >
                                    <Star size={15} aria-hidden="true" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {!otherFlows.length && !creatingFlow && (
                            <tr>
                              <td colSpan={5} className="ba-type-flow__table-empty">
                                <EmptyFlowList
                                  disabled={Boolean(editingId || nameEditingId) || saving}
                                  onAdd={() => {
                                    setCreatingFlow(true);
                                  }}
                                />
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                }
              </div>
            )}
          </div>
          {mappingFlow && (
            <div className="ba-type-flow__mapping-slot">
              <BaTypeFlowMappingPanel
                key={mappingFlow.id}
                flow={mappingFlow}
                onClose={closeMapping}
                editing={mappingEditing}
                flowEditing={Boolean(editingId || nameEditingId)}
                onEditingChange={setMappingEditing}
                onBusyChange={setMappingBusy}
                onDefaultMappingChanged={updateDefaultMapping}
                onNotice={showNotice}
              />
            </div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer inert={confirmClose || undefined}>
        <button
          type="button"
          className="btn btn-outline-secondary"
          disabled={saving || Boolean(pendingDefault) || mappingEditing || mappingBusy}
          onClick={requestClose}
        >
          Tutup
        </button>
      </Modal.Footer>
      <ToastContainer className="global-toast-container ba-type-flow__toast-container">
        {!confirmClose && notice && <GlobalToast key={notice.id} toast={notice} onClose={dismissNotice} />}
      </ToastContainer>
      {confirmClose && <CloseFlowConfirmation onContinue={() => setConfirmClose(false)} onDiscard={onClose} />}
    </Modal>
  );
}
