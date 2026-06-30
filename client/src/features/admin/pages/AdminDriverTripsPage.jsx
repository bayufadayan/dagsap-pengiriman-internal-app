import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { Alert, Button, Form, Modal, Spinner } from "react-bootstrap";
import { Plus, RefreshCcw, Route, Timer, Truck } from "lucide-react";

import axiosInstance from "@/lib/api/axiosInstance";
import AdminPageShell from "../components/AdminPageShell";

const TRIP_STATUS = ["preparing", "departed", "arrived", "completed", "cancelled"];
const emptyForm = { driver_id: "", box_id: "", from_location_id: "", to_location_id: "", status: "preparing", departed_at: "", arrived_at: "", completed_at: "", notes: "" };

function normalizeRows(response) { const data = response?.data?.data; if (Array.isArray(data)) return data; if (Array.isArray(data?.rows)) return data.rows; return []; }
function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") { return error?.response?.data?.message || error?.message || fallback; }
function humanize(value) { if (value === null || value === undefined || value === "") return "-"; return String(value).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }
function formatDateTime(value) { if (!value) return "-"; return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value)); }
function toDateTimeInput(value) { if (!value) return ""; const date = new Date(value); date.setMinutes(date.getMinutes() - date.getTimezoneOffset()); return date.toISOString().slice(0, 16); }
function fromDateTimeInput(value) { return value ? new Date(value).toISOString() : null; }
function StatusBadge({ value, label }) { const normalized = String(value ?? "").toLowerCase(); const variant = ["completed", "arrived", "success"].includes(normalized) ? "done" : ["departed", "in_transit", "picked_up"].includes(normalized) ? "transit" : ["cancelled", "failed"].includes(normalized) ? "urgent" : "pending"; return <span className={`status-stamp status-stamp--${variant}`}>{label || humanize(value)}</span>; }
function MetricCard({ icon: Icon, label, value, helper, tone = "default" }) { const toneMap = { default: { bg: "var(--airmail-pale)", color: "var(--airmail-ink)" }, primary: { bg: "var(--airmail-mid)", color: "#fff" }, warning: { bg: "#fff5e6", color: "#9a5b13" }, danger: { bg: "#fff0ed", color: "#b9432f" } }; const s = toneMap[tone] || toneMap.default; return <div className="h-100 bg-white" style={{ border: "1px solid var(--airmail-pale)", borderRadius: 12, padding: "1rem" }}><div className="d-flex align-items-start justify-content-between gap-3"><div><p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: .62, fontSize: ".78rem" }}>{label}</p><div className="header-font fw-bold" style={{ color: "var(--airmail-ink)", fontSize: "1.4rem", lineHeight: 1.1 }}>{value}</div></div>{Icon && <div className="d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: s.bg, color: s.color }}><Icon size={18} /></div>}</div>{helper && <p className="body-font mb-0 mt-2" style={{ color: "var(--airmail-ink)", opacity: .58, fontSize: ".76rem" }}>{helper}</p>}</div>; }
function ToolbarButton({ icon: Icon, children, variant = "light", ...props }) { const primary = variant === "primary"; return <button type="button" className="btn d-inline-flex align-items-center justify-content-center gap-2 fw-semibold" style={{ minHeight: 40, borderRadius: 8, border: primary ? "none" : "1px solid var(--airmail-pale)", color: primary ? "#fff" : "var(--airmail-ink)", backgroundColor: primary ? "var(--airmail-mid)" : "#fff", fontSize: ".82rem" }} {...props}>{Icon && <Icon size={15} />}{children}</button>; }

function AdminGridPanel({
  title = "Data Management",
  description,
  rowData = [],
  columnDefs = [],
  defaultColDef = {},
  paginationPageSize = 10,
  loading = false,
  loadingLabel = "Mengambil data...",
  onRefresh,
  fileName = "admin-data.csv",
  gridProps = {},
}) {
  const gridRef = useRef(null);
  const [density, setDensity] = useState("default");

  const densityMap = {
    compact: {
      rowHeight: 36,
      headerHeight: 42,
      floatingFiltersHeight: 38,
    },
    default: {
      rowHeight: 42,
      headerHeight: 48,
      floatingFiltersHeight: 40,
    },
    comfortable: {
      rowHeight: 52,
      headerHeight: 54,
      floatingFiltersHeight: 44,
    },
  };

  const activeDensity = densityMap[density] ?? densityMap.default;

  const applyQuickFilter = useCallback((value) => {
    gridRef.current?.api?.setGridOption("quickFilterText", value || "");
  }, []);

  const exportCsv = useCallback(() => {
    gridRef.current?.api?.exportDataAsCsv({
      fileName,
    });
  }, [fileName]);

  const mergedDefaultColDef = useMemo(
    () => ({
      flex: 1,
      minWidth: 140,
      sortable: true,
      filter: true,
      floatingFilter: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      suppressHeaderMenuButton: false,
      ...defaultColDef,
    }),
    [defaultColDef],
  );

  return (
    <section className="admin-grid-panel">
      <div className="admin-grid-card">
        <div className="admin-grid-toolbar">
          <div className="admin-grid-toolbar-inner">
            <div className="admin-grid-heading">
              <h6 className="admin-grid-title mb-0">{title}</h6>
              <p className="admin-grid-description mb-0">
                {description ?? `${rowData.length} data tersedia`}
              </p>
            </div>

            <div className="admin-grid-actions">
              <input
                type="text"
                className= "form-control form-control-sm admin-grid-search"
                placeholder="Cari data..."
                onChange={(event) => applyQuickFilter(event.target.value)}
              />

              <div className="admin-grid-density-group" aria-label="Grid density">
                {[
                  ["compact", "Compact"],
                  ["default", "Default"],
                  ["comfortable", "Comfort"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={`admin-grid-density-btn ${density === value ? "active" : ""}`}
                    onClick={() => setDensity(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {onRefresh && (
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center justify-content-center gap-2 admin-grid-export-btn"
                  onClick={onRefresh}
                  disabled={loading}
                >
                  <RefreshCcw size={14} />
                  Refresh
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm admin-grid-export-btn"
                onClick={exportCsv}
                disabled={loading || rowData.length === 0}
              >
                Export CSV
              </button>
            </div>
          </div>
        </div>

        <div className="admin-grid-body">
          <div className="ag-theme-quartz admin-grid-theme">
            {loading ? (
              <div className="admin-grid-loading">
                <Spinner size="sm" />
                {loadingLabel}
              </div>
            ) : (
              <AgGridReact
                ref={gridRef}
                rowData={rowData}
                columnDefs={columnDefs}
                defaultColDef={mergedDefaultColDef}
                pagination
                paginationPageSize={paginationPageSize}
                paginationPageSizeSelector={[10, 20, 50, 100]}
                rowHeight={activeDensity.rowHeight}
                headerHeight={activeDensity.headerHeight}
                floatingFiltersHeight={activeDensity.floatingFiltersHeight}
                animateRows
                rowSelection="single"
                domLayout="normal"
                {...gridProps}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AdminDriverTripsPage() {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const drivers = useMemo(() => users.filter((user) => user.role === "driver" && user.is_active !== false), [users]);
  const userNameById = useMemo(() => new Map(users.map((u) => [u.id, u.name])), [users]);
  const boxCodeById = useMemo(() => new Map(boxes.map((b) => [b.id, b.code])), [boxes]);
  const locationNameById = useMemo(() => new Map(locations.map((l) => [l.id, `${l.code || "-"} — ${l.name}`])), [locations]);

  const loadData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [tripsResponse, usersResponse, boxesResponse, locationsResponse] = await Promise.all([
        axiosInstance.get("/driver-trips", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/users", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/boxes", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/locations", { params: { page: 1, limit: 100, is_active: true } }),
      ]);
      setRows(normalizeRows(tripsResponse)); setUsers(normalizeRows(usersResponse)); setBoxes(normalizeRows(boxesResponse)); setLocations(normalizeRows(locationsResponse));
    } catch (err) { setError(getErrorMessage(err, "Gagal mengambil data trip driver.")); }
    finally { setLoading(false); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadData(); }, [loadData]);

  function openCreateModal() { setSelectedRow(null); setForm(emptyForm); setModalMode("create"); setError(""); setSuccess(""); }
  function openEditModal(row) { setSelectedRow(row); setForm({ driver_id: row.driver_id || row.driver?.id || "", box_id: row.box_id || row.box?.id || "", from_location_id: row.from_location_id || row.fromLocation?.id || "", to_location_id: row.to_location_id || row.toLocation?.id || "", status: row.status || "preparing", departed_at: toDateTimeInput(row.departed_at), arrived_at: toDateTimeInput(row.arrived_at), completed_at: toDateTimeInput(row.completed_at), notes: row.notes || "" }); setModalMode("edit"); setError(""); setSuccess(""); }
  function openDetailModal(row) { setSelectedRow(row); setModalMode("detail"); setError(""); setSuccess(""); }
  function openDeleteModal(row) { setSelectedRow(row); setModalMode("delete"); setError(""); setSuccess(""); }
  function closeModal() { if (!saving) { setModalMode(null); setSelectedRow(null); setForm(emptyForm); } }
  function handleChange(event) { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })); }

  async function handleSubmit(event) {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      if (modalMode === "create") {
        await axiosInstance.post("/driver-trips", { driver_id: form.driver_id, box_id: form.box_id, from_location_id: form.from_location_id, to_location_id: form.to_location_id, notes: form.notes.trim() || null });
        setSuccess("Trip driver berhasil dibuat.");
      }
      if (modalMode === "edit" && selectedRow) {
        await axiosInstance.patch(`/driver-trips/${selectedRow.id}`, { driver_id: form.driver_id || undefined, box_id: form.box_id || undefined, from_location_id: form.from_location_id || undefined, to_location_id: form.to_location_id || null, status: form.status, departed_at: fromDateTimeInput(form.departed_at), arrived_at: fromDateTimeInput(form.arrived_at), completed_at: fromDateTimeInput(form.completed_at), notes: form.notes.trim() || null });
        setSuccess("Trip driver berhasil diperbarui.");
      }
      await loadData(); setModalMode(null);
    } catch (err) { setError(getErrorMessage(err, "Gagal menyimpan trip driver.")); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!selectedRow) return; setSaving(true); setError("");
    try { await axiosInstance.delete(`/driver-trips/${selectedRow.id}`); await loadData(); setModalMode(null); setSuccess("Trip driver berhasil dihapus."); }
    catch (err) { setError(getErrorMessage(err, "Gagal menghapus trip driver.")); }
    finally { setSaving(false); }
  }

  const columnDefs = useMemo(() => [
    { headerName: "Kode Trip", field: "code", pinned: "left", minWidth: 190 },
    { headerName: "Driver", field: "driver_id", minWidth: 190, valueGetter: (p) => p.data?.driver?.name || userNameById.get(p.data?.driver_id) || "-" },
    { headerName: "Box", field: "box_id", minWidth: 220, valueGetter: (p) => p.data?.box?.code || boxCodeById.get(p.data?.box_id) || "-" },
    { headerName: "Dari", field: "from_location_id", minWidth: 220, valueGetter: (p) => p.data?.fromLocation?.name || locationNameById.get(p.data?.from_location_id) || "-" },
    { headerName: "Ke", field: "to_location_id", minWidth: 220, valueGetter: (p) => p.data?.toLocation?.name || locationNameById.get(p.data?.to_location_id) || "-" },
    { headerName: "Status", field: "status", minWidth: 150, cellRenderer: (p) => <StatusBadge value={p.value} /> },
    { headerName: "Berangkat", field: "departed_at", minWidth: 180, valueFormatter: (p) => formatDateTime(p.value) },
    { headerName: "Tiba", field: "arrived_at", minWidth: 180, valueFormatter: (p) => formatDateTime(p.value) },
    { headerName: "Selesai", field: "completed_at", minWidth: 180, valueFormatter: (p) => formatDateTime(p.value) },
    { headerName: "Catatan", field: "notes", minWidth: 240, valueFormatter: (p) => p.value || "-" },
    { headerName: "Aksi", pinned: "right", minWidth: 210, sortable: false, filter: false, floatingFilter: false, cellRenderer: (params) => <div className="d-flex align-items-center gap-2 h-100"><button className="border-0 bg-transparent fw-semibold p-0" style={{ color: "var(--airmail-mid)", fontSize: ".78rem" }} onClick={() => openDetailModal(params.data)}>Detail</button><button className="border-0 bg-transparent fw-semibold p-0" style={{ color: "var(--airmail-ink)", fontSize: ".78rem" }} onClick={() => openEditModal(params.data)}>Edit</button><button className="border-0 bg-transparent fw-semibold p-0" style={{ color: "#c8482a", fontSize: ".78rem" }} onClick={() => openDeleteModal(params.data)}>Hapus</button></div> },
  ], [boxCodeById, locationNameById, userNameById]);

  const activeTrips = rows.filter((item) => ["preparing", "departed", "arrived"].includes(item.status)).length;
  const doneTrips = rows.filter((item) => item.status === "completed").length;

  return (
    <AdminPageShell title="Manajemen Trip Driver" subtitle="Kelola perjalanan driver yang membawa box dari satu lokasi ke lokasi lain." actions={<ToolbarButton icon={Plus} variant="primary" onClick={openCreateModal}>Buat Trip</ToolbarButton>}>
      <div className="row g-3 mb-4"><div className="col-12 col-md-4"><MetricCard icon={Route} label="Total Trip" value={rows.length} helper="Semua perjalanan" /></div><div className="col-12 col-md-4"><MetricCard icon={Truck} label="Trip Aktif" value={activeTrips} helper="Preparing/departed/arrived" tone="primary" /></div><div className="col-12 col-md-4"><MetricCard icon={Timer} label="Selesai" value={doneTrips} helper="Completed trip" /></div></div>
      {(error || success) && <Alert variant={error ? "danger" : "success"} onClose={() => { setError(""); setSuccess(""); }} dismissible>{error || success}</Alert>}

      <AdminGridPanel
        title="Data Trip Driver"
        description="Kelola perjalanan driver, box yang dibawa, lokasi tujuan, dan status trip."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data trip..."
        onRefresh={loadData}
        fileName="admin-driver-trips.csv"
        gridProps={{ suppressCellFocus: true, getRowId: (params) => params.data.id }}
      />
      <Modal show={["create", "edit"].includes(modalMode)} onHide={closeModal} size="lg" centered scrollable><Form onSubmit={handleSubmit}><Modal.Header closeButton={!saving}><Modal.Title className="header-font fw-bold">{modalMode === "create" ? "Buat Trip Driver" : "Edit Trip Driver"}</Modal.Title></Modal.Header><Modal.Body>{error && <Alert variant="danger">{error}</Alert>}<div className="row g-3"><div className="col-12 col-md-6"><Form.Label>Driver</Form.Label><Form.Select name="driver_id" value={form.driver_id} onChange={handleChange} required><option value="">Pilih driver</option>{drivers.map((d) => <option key={d.id} value={d.id}>{d.employee_id || "DRV"} — {d.name}</option>)}</Form.Select></div><div className="col-12 col-md-6"><Form.Label>Box</Form.Label><Form.Select name="box_id" value={form.box_id} onChange={handleChange} required><option value="">Pilih box</option>{boxes.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</Form.Select></div><div className="col-12 col-md-6"><Form.Label>Dari Lokasi</Form.Label><Form.Select name="from_location_id" value={form.from_location_id} onChange={handleChange} required><option value="">Pilih lokasi asal</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.code} — {l.name}</option>)}</Form.Select></div><div className="col-12 col-md-6"><Form.Label>Ke Lokasi</Form.Label><Form.Select name="to_location_id" value={form.to_location_id} onChange={handleChange} required><option value="">Pilih lokasi tujuan</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.code} — {l.name}</option>)}</Form.Select></div>{modalMode === "edit" && <><div className="col-12 col-md-6"><Form.Label>Status</Form.Label><Form.Select name="status" value={form.status} onChange={handleChange}>{TRIP_STATUS.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</Form.Select></div><div className="col-12 col-md-6"><Form.Label>Berangkat</Form.Label><Form.Control type="datetime-local" name="departed_at" value={form.departed_at} onChange={handleChange} /></div><div className="col-12 col-md-6"><Form.Label>Tiba</Form.Label><Form.Control type="datetime-local" name="arrived_at" value={form.arrived_at} onChange={handleChange} /></div><div className="col-12 col-md-6"><Form.Label>Selesai</Form.Label><Form.Control type="datetime-local" name="completed_at" value={form.completed_at} onChange={handleChange} /></div></>}<div className="col-12"><Form.Label>Catatan</Form.Label><Form.Control as="textarea" rows={3} name="notes" value={form.notes} onChange={handleChange} /></div></div></Modal.Body><Modal.Footer><Button variant="light" onClick={closeModal} disabled={saving}>Batal</Button><Button type="submit" disabled={saving} style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}>{saving ? "Menyimpan..." : "Simpan"}</Button></Modal.Footer></Form></Modal>
      <Modal show={modalMode === "detail"} onHide={closeModal} centered size="lg"><Modal.Header closeButton><Modal.Title className="header-font fw-bold">Detail Trip Driver</Modal.Title></Modal.Header><Modal.Body>{selectedRow && <div className="row g-3">{["code", "driver_id", "box_id", "from_location_id", "to_location_id", "status", "departed_at", "arrived_at", "completed_at", "notes"].map((key) => <div className="col-12 col-md-6" key={key}><div className="small text-muted">{humanize(key)}</div><div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>{key === "driver_id" ? (selectedRow.driver?.name || userNameById.get(selectedRow[key]) || "-") : key === "box_id" ? (selectedRow.box?.code || boxCodeById.get(selectedRow[key]) || "-") : key.endsWith("location_id") ? (selectedRow[key === "from_location_id" ? "fromLocation" : "toLocation"]?.name || locationNameById.get(selectedRow[key]) || "-") : key.includes("_at") ? formatDateTime(selectedRow[key]) : String(selectedRow[key] ?? "-")}</div></div>)}</div>}</Modal.Body></Modal>
      <Modal show={modalMode === "delete"} onHide={closeModal} centered><Modal.Header closeButton={!saving}><Modal.Title className="header-font fw-bold">Hapus Trip?</Modal.Title></Modal.Header><Modal.Body>{error && <Alert variant="danger">{error}</Alert>}<p className="mb-0">Trip <strong>{selectedRow?.code}</strong> akan dihapus. Backend akan menolak jika masih terhubung data lain.</p></Modal.Body><Modal.Footer><Button variant="light" onClick={closeModal} disabled={saving}>Batal</Button><Button variant="danger" onClick={handleDelete} disabled={saving}>{saving ? "Menghapus..." : "Ya, Hapus"}</Button></Modal.Footer></Modal>
    </AdminPageShell>
  );
}
