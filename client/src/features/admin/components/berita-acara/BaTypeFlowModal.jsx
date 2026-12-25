import "./BaTypeFlowModal.css";

import {
  ArrowLeft,
  Check,
  ChevronRight,
  Pencil,
  Plus,
  Star,
  UsersRound,
  Workflow,
  X,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";

import {
  createBaApprovalFlow,
  getBaApprovalFlows,
  setDefaultBaApprovalFlow,
  updateBaApprovalFlow,
} from "@/features/admin/api/berita-acara/adminBaApprovalFlowApi";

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

function TimelineStatus({ status }) {
  if (!status) return null;
  return (
    <div className="ba-type-flow__timeline-status">
      <FlowStatus status={status} indicator />
    </div>
  );
}

function DefaultFlowConfirmation({ flow, saving, closing, error, onCancel, onConfirm }) {
  const panelRef = useRef(null);
  const cancelRef = useRef(null);
  const confirmRef = useRef(null);
  const steps = [...(flow.steps ?? [])].sort((a, b) => a.sequence - b.sequence);

  useEffect(() => {
    cancelRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (saving || closing) panelRef.current?.focus();
  }, [saving, closing]);

  return (
    <div
      ref={panelRef}
      className={`ba-type-flow__confirm-overlay${closing ? " ba-type-flow__confirm-overlay--closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ba-default-confirm-title"
      aria-describedby="ba-default-confirm-description"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          if (!saving && !closing) onCancel();
        }
        if (event.key === "Tab") {
          if (saving || closing) {
            event.preventDefault();
            panelRef.current?.focus();
          } else if (document.activeElement === panelRef.current) {
            event.preventDefault();
            (event.shiftKey ? confirmRef : cancelRef).current?.focus();
          } else if (event.shiftKey && document.activeElement === cancelRef.current) {
            event.preventDefault();
            confirmRef.current?.focus();
          } else if (!event.shiftKey && document.activeElement === confirmRef.current) {
            event.preventDefault();
            cancelRef.current?.focus();
          }
        }
      }}
    >
      <div className="ba-type-flow__confirm-content">
        <div className="ba-type-flow__confirm-heading">
          <h3 id="ba-default-confirm-title">
            <Star size={18} aria-hidden="true" />
            Jadikan flow ini default?
          </h3>
          <svg
            className="ba-type-flow__confirm-heading-art"
            viewBox="0 0 108 32"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M15 16H93"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle cx="15" cy="16" r="7" fill="#e7f2ff" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="54" cy="16" r="7" fill="#e7f2ff" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="93" cy="16" r="9" fill="#d5e8fc" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="m89 16 3 3 5-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div id="ba-default-confirm-description" className="ba-type-flow__confirm-description">
          <p>
            Flow <strong>{flow.name}</strong> akan menjadi flow default.
          </p>
          <div className="ba-type-flow__confirm-sequence">
            <span className="ba-type-flow__confirm-count">Alur ({steps.length} Langkah):</span>
            <div className="ba-type-flow__confirm-steps">
              {steps.map((step, index) => (
                <span className="ba-type-flow__confirm-role" key={step.id ?? index}>
                  {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
                  <span className="ba-type-flow__confirm-role-chip">
                    {roleLabels[step.role] ?? step.role}
                  </span>
                </span>
              ))}
              {steps.length > 0 ? (
                <span className="ba-type-flow__confirm-role ba-type-flow__confirm-end">
                  <ChevronRight size={14} aria-hidden="true" />
                  <span className="ba-type-flow__confirm-end-chip">Selesai</span>
                </span>
              ) : (
                <span className="ba-type-flow__confirm-count">Belum ada langkah</span>
              )}
            </div>
          </div>
        </div>
        {error && (
          <p className="ba-type-flow__confirm-error" role="alert">
            {error}
          </p>
        )}
        <div className="ba-type-flow__confirm-footer">
          <button
            ref={cancelRef}
            type="button"
            className="ba-type-flow__confirm-cancel"
            disabled={saving || closing}
            onClick={onCancel}
          >
            Batal
          </button>
          <button
            ref={confirmRef}
            type="button"
            className="ba-type-flow__confirm-submit"
            disabled={saving || closing}
            onClick={onConfirm}
          >
            {!saving && <Check size={15} aria-hidden="true" />}
            {saving ? "Menyimpan..." : "Jadikan Default"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FlowTimelinePreview({ children, confirmation, closing = false }) {
  return (
    <div
      className={`ba-type-flow__preview${confirmation ? " ba-type-flow__preview--confirming" : ""}${closing ? " ba-type-flow__preview--closing" : ""}`}
    >
      <div className="ba-type-flow__preview-content" inert={Boolean(confirmation)}>
        {children}
      </div>
      {confirmation}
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

function NewFlowRow({ typeId, number, needsDefault, saving, setSaving, onCancel, onCreated }) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("draft");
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
        status,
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
          onChange={(event) => setName(event.target.value)}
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
      <td>
        <select
          className="form-select form-select-sm"
          aria-label="Status flow baru"
          value={status}
          disabled={saving}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="draft">Draft</option>
          <option value="active" disabled={needsDefault}>
            Aktif
          </option>
          <option value="inactive" disabled={needsDefault}>
            Nonaktif
          </option>
        </select>
      </td>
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
      setError(requestError.response?.data?.message ?? "Nama flow gagal disimpan. Coba lagi.");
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
            onChange={(event) => setName(event.target.value)}
          />
          <button
            type="submit"
            className="ba-type-flow__icon-button ba-type-flow__icon-button--save"
            aria-label="Simpan Nama Flow"
            title="Simpan nama"
            disabled={saving}
          >
            <Check size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ba-type-flow__icon-button ba-type-flow__icon-button--cancel"
            aria-label="Batal edit Nama Flow"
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
            aria-label="Edit Nama Flow"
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
  onCancel,
  onSaved,
  onMapping,
}) {
  return (
    <section className="ba-type-flow__card" aria-label={flow.name}>
      <div className="ba-type-flow__card-header">
        <FlowName
          flow={flow}
          isDefault={isDefault}
          editing={nameEditing}
          saving={saving}
          locked={Boolean(confirmation)}
          setSaving={setSaving}
          onEdit={onNameEdit}
          onCancel={onNameCancel}
          onSaved={onNameSaved}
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
        />
      ) : (
        <>
          <FlowTimelinePreview confirmation={confirmation} closing={closing}>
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
                  disabled={saving}
                  onClick={() => onEdit(flow)}
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <FlowSteps steps={flow.steps} />
                <TimelineStatus status={flow.status} />
              </div>
            </div>
          </FlowTimelinePreview>
          <div className="ba-type-flow__mapping-action">
            <button
              type="button"
              className="ba-type-flow__mapping-button"
              data-mapping-flow-id={flow.id}
              disabled={nameEditing || saving || Boolean(confirmation)}
              onClick={() => onMapping(flow)}
            >
              <span className="ba-type-flow__mapping-button-icon">
                <UsersRound size={15} aria-hidden="true" />
              </span>
              Lihat Mapping
              <ChevronRight
                className="ba-type-flow__mapping-button-chevron"
                size={14}
                aria-hidden="true"
              />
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
  const [creatingFlow, setCreatingFlow] = useState(false);
  const [pendingDefault, setPendingDefault] = useState(null);
  const [defaultClosing, setDefaultClosing] = useState(false);
  const [defaultError, setDefaultError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [notice, setNotice] = useState("");
  const [mappingFlow, setMappingFlow] = useState(null);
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
    if (pendingDefault) {
      closeDefaultDialog();
      return;
    }
    if (editingId || nameEditingId || creatingFlow) setConfirmClose(true);
    else onClose();
  }

  function updateFlow(updated) {
    if (updated?.id) {
      setFlows((current) =>
        current.map((flow) => (String(flow.id) === String(updated.id) ? updated : flow)),
      );
    } else {
      setRefresh((value) => value + 1);
    }
    setNotice("Flow berhasil disimpan.");
  }

  function handleSaved(updated) {
    updateFlow(updated);
    cancelEdit();
  }

  function handleCreated(flow) {
    if (flow?.id) setFlows((current) => [...current, flow]);
    else setRefresh((value) => value + 1);
    setCreatingFlow(false);
    setNotice("Flow berhasil dibuat.");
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
      setNotice("Flow default berhasil diganti.");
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
        <DefaultFlowConfirmation
          flow={pendingDefault}
          saving={saving}
          closing={defaultClosing}
          error={defaultError}
          onCancel={closeDefaultDialog}
          onConfirm={confirmDefault}
        />
      )
    );
  }

  function renderFlowCard(flow, isDefault = false) {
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
          setNotice("");
          setNameEditingId(String(flow.id));
        }}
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
    requestAnimationFrame(() =>
      bodyRef.current?.querySelector(`[data-mapping-flow-id="${flowId}"]`)?.focus(),
    );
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
      <Modal.Header closeButton={!saving && !pendingDefault}>
        <Modal.Title id="ba-type-flow-title" className="ba-type-flow__title">
          <Workflow size={20} aria-hidden="true" /> Lihat Flow · {type.name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body
        className={`ba-type-flow__body${mappingFlow ? " ba-type-flow__body--mapping" : ""}`}
      >
        <div className="ba-type-flow__layout">
          <div ref={bodyRef} className="ba-type-flow__main scrollbar-thin-y">
            {confirmClose && (
              <div className="alert alert-warning" role="alert">
                <p className="mb-2">Tutup modal dan buang perubahan Flow?</p>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setConfirmClose(false)}
                  >
                    Lanjut Edit
                  </button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={onClose}>
                    Buang dan Tutup
                  </button>
                </div>
              </div>
            )}
            {notice && (
              <p className="ba-type-flow__notice" role="status">
                {notice}
              </p>
            )}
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
                  {renderFlowCard(selectedFlow)}
                </div>
              </div>
            ) : (
              <div className="ba-type-flow__view">
                {defaultFlow ? (
                  renderFlowCard(defaultFlow, true)
                ) : (
                  <section className="ba-type-flow__card" aria-label="Default">
                    <p className="ba-type-flow__caption">Default</p>
                    <FlowTimelinePreview
                      confirmation={renderDefaultConfirmation()}
                      closing={defaultClosing}
                    >
                      <div className="ba-type-flow__timeline ba-type-flow__timeline--empty">
                        <EmptyDefaultFlow />
                      </div>
                    </FlowTimelinePreview>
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
                            setNotice("");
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
                              needsDefault={!defaultFlow}
                              saving={saving}
                              setSaving={setSaving}
                              onCancel={() => setCreatingFlow(false)}
                              onCreated={handleCreated}
                            />
                          )}
                          {otherFlows.map((flow, index) => (
                            <tr key={flow.id}>
                              <td>{index + 1}</td>
                              <td>{flow.name}</td>
                              <td>{flow.steps?.length ?? 0} step</td>
                              <td>
                                <FlowStatus status={flow.status} indicator />
                              </td>
                              <td>
                                <div className="ba-type-flow__row-actions">
                                  <button
                                    type="button"
                                    className="ba-type-flow__item ba-type-flow__view-action"
                                    data-flow-id={flow.id}
                                    aria-label={`Lihat ${flow.name}`}
                                    disabled={Boolean(
                                      editingId || nameEditingId || creatingFlow || pendingDefault,
                                    )}
                                    onClick={() => openFlow(flow)}
                                  >
                                    Lihat <ChevronRight size={14} aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    className="ba-type-flow__default-action"
                                    aria-label={`Set Default ${flow.name}`}
                                    title="Set Default"
                                    disabled={
                                      Boolean(
                                        editingId ||
                                        nameEditingId ||
                                        creatingFlow ||
                                        pendingDefault,
                                      ) || saving
                                    }
                                    onClick={(event) => {
                                      defaultTriggerRef.current = event.currentTarget;
                                      setNotice("");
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
                                    setNotice("");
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
            <BaTypeFlowMappingPanel
              key={mappingFlow.id}
              flow={mappingFlow}
              onClose={closeMapping}
            />
          )}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <button
          type="button"
          className="btn btn-outline-secondary"
          disabled={saving || Boolean(pendingDefault)}
          onClick={requestClose}
        >
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
