import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";

import { getBarMapping, saveBarItem, saveBarMapping } from "@/features/admin/api/barSettingsApi";

export default function BarMappingModal({ kind, item, types, sections, roles, onClose, onSaved }) {
  const [candidates, setCandidates] = useState(kind === "types" ? sections : types);
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [addingSection, setAddingSection] = useState(false);
  const [sectionName, setSectionName] = useState("");

  useEffect(() => {
    let active = true;
    getBarMapping(kind, item.id)
      .then((data) => {
        if (active)
          setSelected(
            data.map((entry) => ({
              id: kind === "types" ? entry.section_id : entry.type_id,
              response_role_id: entry.response_role_id,
              sort_order: entry.sort_order,
            })),
          );
      })
      .catch((requestError) => {
        if (active) {
          setLoadFailed(true);
          setError(requestError.response?.data?.message ?? "Relasi gagal dimuat.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [item.id, kind]);

  function toggle(candidate) {
    setSelected((current) =>
      current.some((entry) => entry.id === candidate.id)
        ? current.filter((entry) => entry.id !== candidate.id)
        : [
            ...current,
            {
              id: candidate.id,
              response_role_id: "",
              sort_order:
                kind === "types"
                  ? Math.max(0, ...current.map((entry) => Number(entry.sort_order))) + 1
                  : 1,
            },
          ],
    );
  }

  function update(id, key, value) {
    setSelected((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, [key]: value } : entry)),
    );
  }

  async function addSection() {
    if (!sectionName.trim()) {
      setError("Isi nama section terlebih dahulu.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const section = await saveBarItem("sections", null, {
        name: sectionName.trim(),
        is_active: true,
      });
      setCandidates((current) => [...current, section]);
      setSelected((current) => [
        ...current,
        {
          id: section.id,
          response_role_id: "",
          sort_order: Math.max(0, ...current.map((entry) => Number(entry.sort_order))) + 1,
        },
      ]);
      setAddingSection(false);
      setSectionName("");
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Section gagal dibuat.");
    } finally {
      setSaving(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    if (
      selected.some(
        (entry) =>
          !entry.response_role_id ||
          !Number.isInteger(Number(entry.sort_order)) ||
          Number(entry.sort_order) < 1,
      )
    ) {
      setError("Pilih role dan isi urutan yang valid untuk setiap relasi.");
      return;
    }
    if (
      kind === "types" &&
      new Set(selected.map((entry) => Number(entry.sort_order))).size !== selected.length
    ) {
      setError("Urutan section dalam type tidak boleh sama.");
      return;
    }
    setSaving(true);
    try {
      const items = selected.map((entry) => ({
        [kind === "types" ? "section_id" : "type_id"]: entry.id,
        response_role_id: Number(entry.response_role_id),
        sort_order: Number(entry.sort_order),
      }));
      await saveBarMapping(kind, item.id, items);
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Relasi gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  const filtered = candidates.filter((candidate) =>
    candidate.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Modal
      show
      centered
      scrollable
      size="lg"
      backdrop="static"
      onHide={saving ? undefined : onClose}
    >
      <form onSubmit={save}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>
            Kelola {kind === "types" ? "Section" : "Type"}: {item.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          <p className="text-muted">
            Pilih {kind === "types" ? "section" : "type"}, lalu atur role PIC dan urutannya.
          </p>
          {kind === "types" && (
            <div className="mb-3">
              {addingSection ? (
                <div className="d-flex flex-wrap gap-2">
                  <input
                    className="form-control"
                    style={{ maxWidth: "18rem" }}
                    aria-label="Nama section baru"
                    placeholder="Contoh: Kas Operasional"
                    maxLength={100}
                    value={sectionName}
                    onChange={(event) => setSectionName(event.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    disabled={saving}
                    onClick={addSection}
                  >
                    Simpan Section
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setAddingSection(false)}
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => setAddingSection(true)}
                >
                  Tambah Section
                </button>
              )}
            </div>
          )}
          <label className="form-label" htmlFor="bar-mapping-search">
            Cari {kind === "types" ? "section" : "type"}
          </label>
          <input
            id="bar-mapping-search"
            className="form-control mb-3"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama"
          />
          {loading ? (
            <p>Memuat relasi...</p>
          ) : filtered.length === 0 ? (
            <p>Data tidak ditemukan.</p>
          ) : (
            filtered.map((candidate) => {
              const entry = selected.find((value) => value.id === candidate.id);
              return (
                <div key={candidate.id} className="border rounded p-3 mb-2">
                  <label className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={Boolean(entry)}
                      onChange={() => toggle(candidate)}
                    />
                    <span className="form-check-label">
                      {candidate.name}
                      {!candidate.is_active && " (Nonaktif)"}
                    </span>
                  </label>
                  {entry && (
                    <div className="row g-2 mt-1">
                      <div className="col-sm-8">
                        <label className="form-label" htmlFor={`bar-role-${candidate.id}`}>
                          Role PIC
                        </label>
                        <select
                          id={`bar-role-${candidate.id}`}
                          className="form-select"
                          value={entry.response_role_id}
                          onChange={(event) =>
                            update(candidate.id, "response_role_id", event.target.value)
                          }
                        >
                          <option value="">Pilih role</option>
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-sm-4">
                        <label className="form-label" htmlFor={`bar-order-${candidate.id}`}>
                          Urutan
                        </label>
                        <input
                          id={`bar-order-${candidate.id}`}
                          type="number"
                          min="1"
                          className="form-control"
                          value={entry.sort_order}
                          onChange={(event) =>
                            update(candidate.id, "sort_order", event.target.value)
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={saving}
            onClick={onClose}
          >
            Batal
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || loading || loadFailed}
          >
            {saving ? "Menyimpan..." : "Simpan Relasi"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
