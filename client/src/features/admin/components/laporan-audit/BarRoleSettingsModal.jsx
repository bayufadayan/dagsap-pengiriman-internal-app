import "./BarAccessPanel.css";

import { Eye, Layers3, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import MySearchSelectField from "@/components/ui/MySearchSelectField";
import { getAdminUsers } from "@/features/admin/api/adminMasterApi";
import { getBarRoleSettings, saveBarRoleSettings } from "@/features/admin/api/barSettingsApi";

import BaSettingsTabs from "../berita-acara/BaSettingsTabs";

const tabs = [
  { id: "sections", label: "Section PIC", icon: Layers3 },
  { id: "members", label: "Anggota", icon: UsersRound },
  { id: "views", label: "Akses pantau", icon: Eye },
];
const areas = [
  { value: "all", label: "Semua Area" },
  { value: "barat", label: "Barat" },
  { value: "timur", label: "Timur" },
];

export default function BarRoleSettingsModal({ role, roles, types, onClose, onSaved }) {
  const [code, setCode] = useState(role?.code ?? "");
  const [name, setName] = useState(role?.name ?? "");
  const [sections, setSections] = useState([]);
  const [views, setViews] = useState([]);
  const [members, setMembers] = useState([]);
  const [tab, setTab] = useState("sections");
  const [loading, setLoading] = useState(Boolean(role));
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    if (!role) return undefined;
    const controller = new AbortController();
    getBarRoleSettings(role.id, { signal: controller.signal }).then((data) => {
      if (controller.signal.aborted) return;
      setSections(data.section_ids);
      setViews(data.visible_role_ids);
      setMembers(data.members.map((member) => ({
        user_id: member.user_id, area: member.area, user: member.user,
      })));
    }).catch((requestError) => {
      if (!controller.signal.aborted) {
        setLoadFailed(true);
        setError(requestError.response?.data?.message ?? "Pengaturan role gagal dimuat. Tutup dan buka kembali.");
      }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [role]);

  useEffect(() => {
    if (tab !== "members") return undefined;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const data = await getAdminUsers({ q: query.trim(), is_active: true, limit: 100,
          sort_by: "name", sort_order: "ASC" }, { signal: controller.signal });
        if (!controller.signal.aborted) setUsers(data.rows ?? []);
      } catch (requestError) {
        if (!controller.signal.aborted) setSearchError(requestError.response?.data?.message ?? "Pengguna gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 250);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [query, tab]);

  function toggle(setter, id) {
    setter((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    if (!code.trim() || !name.trim()) return;
    setSaving(true);
    try {
      await saveBarRoleSettings(role?.id, {
        code: code.trim(), name: name.trim(), section_ids: sections,
        visible_role_ids: views, members: members.map(({ user_id, area }) => ({ user_id, area })),
      });
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Pengaturan role gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  const options = users.map((user) => ({
    value: user.id, label: `${user.name} (${user.employee_id ?? user.id})`, user,
  }));
  const systemRole = ["auditor", "pic_auditor"].includes(role?.code);

  return (
    <Modal show centered scrollable size="lg" backdrop="static" onHide={saving ? undefined : onClose}>
      <form className="bar-role-settings" onSubmit={save}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>{role ? "Edit Role" : "Tambah Role"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <fieldset disabled={saving || loading || loadFailed}>
            <div className="row g-3 mb-4">
              <div className="col-sm-5">
                <label className="form-label" htmlFor="bar-settings-code">Code</label>
                <input id="bar-settings-code" className="form-control" value={code} required maxLength={50}
                  readOnly={systemRole} onChange={(event) => setCode(event.target.value)} placeholder="Contoh: pic_kop" />
              </div>
              <div className="col-sm-7">
                <label className="form-label" htmlFor="bar-settings-name">Nama Role</label>
                <input id="bar-settings-name" className="form-control" value={name} required maxLength={100}
                  onChange={(event) => setName(event.target.value)} placeholder="Contoh: PIC KOP" />
              </div>
            </div>
            <BaSettingsTabs tabs={tabs} activeTab={tab} onChange={setTab} idPrefix="bar-role-editor" label="Pengaturan role" />
            {loading ? <p role="status">Memuat pengaturan...</p> : (
              <div id={`bar-role-editor-panel-${tab}`} role="tabpanel" aria-labelledby={`bar-role-editor-tab-${tab}`}>
                {tab === "sections" && (
                  <>
                    <p className="bar-role-settings__hint">Pilih section yang akan ditanggapi role ini pada setiap type.</p>
                    {types.length === 0 && <p>Belum ada type. Tambahkan melalui Type Config.</p>}
                    {types.map((type) => (
                      <fieldset className="bar-role-settings__group" key={type.id}>
                        <legend>{type.name}</legend>
                        {(type.typeSections ?? []).length === 0 && <p className="text-muted">Belum ada section.</p>}
                        {[...(type.typeSections ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((entry) => {
                          const other = entry.response_role_id && entry.response_role_id !== role?.id;
                          return (
                            <label className="bar-role-settings__option" key={entry.id}>
                              <input type="checkbox" className="form-check-input" checked={sections.includes(entry.id)}
                                disabled={Boolean(other) || !entry.section?.is_active}
                                onChange={() => toggle(setSections, entry.id)} />
                              <span>{entry.section?.name ?? "Section"}</span>
                              {other && <small>{entry.responseRole?.name ?? "Role lain"}</small>}
                            </label>
                          );
                        })}
                      </fieldset>
                    ))}
                  </>
                )}
                {tab === "members" && (
                  <>
                    <p className="bar-role-settings__hint">Anggota yang sesuai area menerima tugas yang sama. Satu tanggapan sudah menyelesaikan section.</p>
                    <MySearchSelectField label="Tambah anggota" placeholder="Cari nama atau NIK"
                      options={options} value={null} isLoading={searching} filterOption={null}
                      isOptionDisabled={(option) => members.some((member) => member.user_id === option.value)}
                      onInputChange={(value, action) => { if (action.action === "input-change") setQuery(value); }}
                      onChange={(option) => {
                        if (option && !members.some((member) => member.user_id === option.value)) {
                          setMembers((current) => [...current, { user_id: option.value, area: "all", user: option.user }]);
                          setQuery("");
                        }
                      }} />
                    {searchError && <p className="text-danger" role="alert">{searchError}</p>}
                    <div className="bar-role-settings__members">
                      {members.length === 0 && <p className="text-muted">Belum ada anggota.</p>}
                      {members.map((member) => (
                        <div className="bar-role-settings__member" key={member.user_id}>
                          <div><strong>{member.user?.name ?? member.user_id}</strong>
                            <small>{member.user?.employee_id ?? member.user_id}{member.user?.is_active === false ? " · Nonaktif" : ""}</small></div>
                          <select className="form-select" aria-label={`Area ${member.user?.name ?? member.user_id}`}
                            value={member.area} onChange={(event) => setMembers((current) => current.map((item) =>
                              item.user_id === member.user_id ? { ...item, area: event.target.value } : item))}>
                            {areas.map((area) => <option key={area.value} value={area.value}>{area.label}</option>)}
                          </select>
                          <button type="button" className="btn btn-sm btn-outline-danger"
                            onClick={() => setMembers((current) => current.filter((item) => item.user_id !== member.user_id))}>Hapus</button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {tab === "views" && (
                  <>
                    <p className="bar-role-settings__hint">Anggota role ini dapat melihat section milik role yang dipilih sesuai area keanggotaannya.</p>
                    <fieldset className="bar-role-settings__group">
                      <legend>Role yang dipantau</legend>
                      {roles.filter((item) => item.id !== role?.id).map((item) => (
                        <label className="bar-role-settings__option" key={item.id}>
                          <input className="form-check-input" type="checkbox" checked={views.includes(item.id)}
                            onChange={() => toggle(setViews, item.id)} />
                          <span>{item.name}</span><small>{item.code}</small>
                        </label>
                      ))}
                    </fieldset>
                  </>
                )}
              </div>
            )}
          </fieldset>
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={saving || loading || loadFailed}>
            {saving ? "Menyimpan..." : "Simpan Role"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
