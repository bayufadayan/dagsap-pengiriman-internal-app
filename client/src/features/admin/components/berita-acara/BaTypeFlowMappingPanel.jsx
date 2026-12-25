import { ArrowLeft, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { getBaPicMapping, getBaPicMappings } from "@/features/admin/api/berita-acara/adminBaPicMappingApi";
import { getBaUserRoles } from "@/features/admin/api/berita-acara/adminBaUserRoleApi";

export default function BaTypeFlowMappingPanel({ flow, onClose }) {
  const [mappings, setMappings] = useState([]);
  const [users, setUsers] = useState([]);
  const [mappingId, setMappingId] = useState("");
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const titleRef = useRef(null);

  useEffect(() => { titleRef.current?.focus(); }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      setDetail(null);
      try {
        const options = { signal: controller.signal };
        const [items, roles] = await Promise.all([
          getBaPicMappings({ ...options, params: { flow_id: flow.id } }),
          getBaUserRoles(options),
        ]);
        if (controller.signal.aborted) return;
        setMappings(items);
        setUsers(roles);
        setMappingId(String((items.find((item) => item.is_default) ?? items[0])?.id ?? ""));
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Mapping gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [flow.id, refresh]);

  useEffect(() => {
    if (!mappingId) return undefined;
    const controller = new AbortController();
    async function loadDetail() {
      setLoadingDetail(true);
      setDetail(null);
      try {
        const data = await getBaPicMapping(mappingId, { signal: controller.signal });
        if (!controller.signal.aborted) setDetail(data);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError.response?.data?.message ?? "Detail mapping gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoadingDetail(false);
      }
    }
    loadDetail();
    return () => controller.abort();
  }, [mappingId, refresh]);

  return (
    <aside className="ba-type-flow__mapping-panel scrollbar-thin-y" aria-label="Mapping Flow">
      <div className="ba-type-flow__mapping-header">
        <div><h3 ref={titleRef} tabIndex={-1}>Mapping</h3><p>{flow.name}</p></div>
        <button type="button" className="ba-type-flow__edit-button" aria-label="Tutup Mapping" onClick={onClose}><X size={16} aria-hidden="true" /></button>
      </div>
      <button type="button" className="ba-type-flow__mapping-back" onClick={onClose}><ArrowLeft size={15} aria-hidden="true" /> Kembali ke Flow</button>
      {loading ? <p role="status">Memuat mapping...</p> : error ? (
        <div className="alert alert-danger" role="alert">
          <p>{error}</p><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => { setMappingId(""); setRefresh((value) => value + 1); }}>Coba Lagi</button>
        </div>
      ) : !mappings.length ? <p className="ba-type-flow__empty">Belum ada mapping untuk flow ini.</p> : (
        <>
          <label className="ba-type-flow__mapping-select">
            Mapping
            <select className="form-select form-select-sm" value={mappingId} onChange={(event) => setMappingId(event.target.value)}>
              {mappings.map((mapping) => <option key={mapping.id} value={mapping.id}>{mapping.name}{mapping.is_default ? " · Default" : ""}</option>)}
            </select>
          </label>
          {loadingDetail ? <p role="status">Memuat PIC...</p> : detail && (
            <ol className="ba-type-flow__mapping-steps">
              {[...(flow.steps ?? [])].sort((a, b) => a.sequence - b.sequence).map((step) => {
                const assignment = detail.steps?.find((item) => String(item.ba_approval_flow_step_id) === String(step.id));
                const user = users.find((entry) => String(entry.user_id) === String(assignment?.user_id))?.user;
                return (
                  <li key={step.id}>
                    <strong>{step.sequence}. {step.label}</strong>
                    <span>{step.role === "creator" ? "User pembuat BA" : user?.name ?? assignment?.user_id ?? "PIC belum ditentukan"}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </aside>
  );
}
