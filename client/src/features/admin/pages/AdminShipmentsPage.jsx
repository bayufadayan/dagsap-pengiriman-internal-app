import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { Alert, Button, Form, Modal, Spinner } from "react-bootstrap";
import { Package, PackageCheck, Plus, RefreshCcw, RotateCcw } from "lucide-react";

import axiosInstance from "@/lib/api/axiosInstance";
import AdminPageShell from "../components/AdminPageShell";

const SHIPMENT_STATUS = ["pending", "at_origin", "boxed", "ready_for_pickup", "picked_up", "in_transit", "at_location", "delivered", "confirmed", "completed", "return_requested", "returning", "cancelled"];
const emptyForm = {
  code: "",
  sender_id: "",
  sender_name: "",
  sender_phone: "",
  recipient_id: "",
  recipient_name: "",
  recipient_phone: "",
  origin_location_id: "",
  destination_location_id: "",
  current_location_id: "",
  current_box_id: "",
  current_driver_trip_id: "",
  status: "pending",
  is_round_trip: false,
  notes: "",
  item_name: "",
  item_quantity: 1,
  item_description: "",
};

function normalizeRows(response) { const data = response?.data?.data; if (Array.isArray(data)) return data; if (Array.isArray(data?.rows)) return data.rows; return []; }
function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") { return error?.response?.data?.message || error?.message || fallback; }
function humanize(value) { if (value === null || value === undefined || value === "") return "-"; return String(value).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }
function formatDateTime(value) { if (!value) return "-"; return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value)); }
function StatusBadge({ value, label }) { const v = String(value ?? "").toLowerCase(); const variant = ["completed", "confirmed", "delivered", "active", "success"].includes(v) ? "done" : ["picked_up", "in_transit", "at_location", "boxed", "ready_for_pickup", "returning"].includes(v) ? "transit" : ["cancelled", "failed"].includes(v) ? "urgent" : "pending"; return <span className={`status-stamp status-stamp--${variant}`}>{label || humanize(value)}</span>; }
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
              <h6 className="admin-grid-title  mb-0">{title}</h6>
              <p className="admin-grid-description  mb-0">
                {description ?? `${rowData.length} data tersedia`}
              </p>
            </div>

            <div className="admin-grid-actions">
              <input
                type="text"
                className="form-control form-control-sm admin-grid-search"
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
                    className={`admin-grid-density-btn" ${density === value ? 'active' : ""}`}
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

export default function AdminShipmentsPage() {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [driverTrips, setDriverTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const locationNameById = useMemo(() => new Map(locations.map((l) => [l.id, `${l.code || "-"} — ${l.name}`])), [locations]);
  // eslint-disable-next-line no-unused-vars
  const userNameById = useMemo(() => new Map(users.map((u) => [u.id, u.name])), [users]);
  const boxCodeById = useMemo(() => new Map(boxes.map((b) => [b.id, b.code])), [boxes]);
  const tripCodeById = useMemo(() => new Map(driverTrips.map((t) => [t.id, t.code])), [driverTrips]);

  const loadData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [shipmentsRes, usersRes, locationsRes, boxesRes, tripsRes] = await Promise.all([
        axiosInstance.get("/shipments", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/users", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/locations", { params: { page: 1, limit: 100, is_active: true } }),
        axiosInstance.get("/boxes", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/driver-trips", { params: { page: 1, limit: 100 } }),
      ]);
      setRows(normalizeRows(shipmentsRes)); setUsers(normalizeRows(usersRes)); setLocations(normalizeRows(locationsRes)); setBoxes(normalizeRows(boxesRes)); setDriverTrips(normalizeRows(tripsRes));
    } catch (err) { setError(getErrorMessage(err, "Gagal mengambil data shipment.")); }
    finally { setLoading(false); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadData(); }, [loadData]);

  function openCreateModal() { setSelectedRow(null); setForm(emptyForm); setModalMode("create"); setError(""); setSuccess(""); }
  function openEditModal(row) { setSelectedRow(row); setForm({ code: row.code || "", sender_id: row.sender_id || "", sender_name: row.sender_name || "", sender_phone: row.sender_phone || "", recipient_id: row.recipient_id || "", recipient_name: row.recipient_name || "", recipient_phone: row.recipient_phone || "", origin_location_id: row.origin_location_id || row.originLocation?.id || "", destination_location_id: row.destination_location_id || row.destinationLocation?.id || "", current_location_id: row.current_location_id || row.currentLocation?.id || "", current_box_id: row.current_box_id || row.currentBox?.id || "", current_driver_trip_id: row.current_driver_trip_id || row.currentDriverTrip?.id || "", status: row.status || "pending", is_round_trip: Boolean(row.is_round_trip), notes: row.notes || "", item_name: "", item_quantity: 1, item_description: "" }); setModalMode("edit"); setError(""); setSuccess(""); }
  function openDetailModal(row) { setSelectedRow(row); setModalMode("detail"); setError(""); setSuccess(""); }
  function openDeleteModal(row) { setSelectedRow(row); setModalMode("delete"); setError(""); setSuccess(""); }
  function closeModal() { if (!saving) { setModalMode(null); setSelectedRow(null); setForm(emptyForm); } }
  function handleChange(event) { const { name, value, type, checked } = event.target; setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value })); }

  async function handleSubmit(event) {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      if (modalMode === "create") {
        const items = form.item_name.trim() ? [{ item_name: form.item_name.trim(), quantity: Number(form.item_quantity || 1), description: form.item_description.trim() || null }] : [];
        await axiosInstance.post("/shipments", { sender_id: form.sender_id || null, sender_name: form.sender_name.trim(), sender_phone: form.sender_phone.trim() || null, recipient_id: form.recipient_id || null, recipient_name: form.recipient_name.trim(), recipient_phone: form.recipient_phone.trim() || null, origin_location_id: form.origin_location_id, destination_location_id: form.destination_location_id, is_round_trip: Boolean(form.is_round_trip), notes: form.notes.trim() || null, items });
        setSuccess("Shipment berhasil dibuat.");
      }
      if (modalMode === "edit" && selectedRow) {
        await axiosInstance.patch(`/shipments/${selectedRow.id}`, { code: form.code.trim() || undefined, sender_id: form.sender_id || null, sender_name: form.sender_name.trim() || undefined, sender_phone: form.sender_phone.trim() || null, recipient_id: form.recipient_id || null, recipient_name: form.recipient_name.trim() || undefined, recipient_phone: form.recipient_phone.trim() || null, origin_location_id: form.origin_location_id || undefined, destination_location_id: form.destination_location_id || undefined, current_location_id: form.current_location_id || null, current_box_id: form.current_box_id || null, current_driver_trip_id: form.current_driver_trip_id || null, status: form.status, is_round_trip: Boolean(form.is_round_trip), notes: form.notes.trim() || null });
        setSuccess("Shipment berhasil diperbarui.");
      }
      await loadData(); setModalMode(null);
    } catch (err) { setError(getErrorMessage(err, "Gagal menyimpan shipment.")); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!selectedRow) return; setSaving(true); setError("");
    try { await axiosInstance.delete(`/shipments/${selectedRow.id}`); await loadData(); setModalMode(null); setSuccess("Shipment berhasil dihapus."); }
    catch (err) { setError(getErrorMessage(err, "Gagal menghapus shipment.")); }
    finally { setSaving(false); }
  }

  const columnDefs = useMemo(() => [
    { headerName: "Kode", field: "code", pinned: "left", minWidth: 180 },
    { headerName: "Pengirim", field: "sender_name", minWidth: 170 },
    { headerName: "Penerima", field: "recipient_name", minWidth: 170 },
    { headerName: "Asal", field: "origin_location_id", minWidth: 210, valueGetter: (p) => p.data?.originLocation?.name || locationNameById.get(p.data?.origin_location_id) || "-" },
    { headerName: "Tujuan", field: "destination_location_id", minWidth: 210, valueGetter: (p) => p.data?.destinationLocation?.name || locationNameById.get(p.data?.destination_location_id) || "-" },
    { headerName: "Saat Ini", field: "current_location_id", minWidth: 210, valueGetter: (p) => p.data?.currentLocation?.name || locationNameById.get(p.data?.current_location_id) || "-" },
    { headerName: "Box", field: "current_box_id", minWidth: 180, valueGetter: (p) => p.data?.currentBox?.code || boxCodeById.get(p.data?.current_box_id) || "-" },
    { headerName: "Trip", field: "current_driver_trip_id", minWidth: 180, valueGetter: (p) => p.data?.currentDriverTrip?.code || tripCodeById.get(p.data?.current_driver_trip_id) || "-" },
    { headerName: "Status", field: "status", minWidth: 160, cellRenderer: (p) => <StatusBadge value={p.value} /> },
    { headerName: "Round Trip", field: "is_round_trip", minWidth: 140, cellRenderer: (p) => <StatusBadge value={p.value ? "returning" : "pending"} label={p.value ? "Ya" : "Tidak"} /> },
    { headerName: "Dibuat", field: "created_at", minWidth: 180, valueFormatter: (p) => formatDateTime(p.value) },
    { headerName: "Catatan", field: "notes", minWidth: 240, valueFormatter: (p) => p.value || "-" },
    { headerName: "Aksi", pinned: "right", minWidth: 210, sortable: false, filter: false, floatingFilter: false, cellRenderer: (params) => <div className="d-flex align-items-center gap-2 h-100"><button className="border-0 bg-transparent fw-semibold p-0" style={{ color: "var(--airmail-mid)", fontSize: ".78rem" }} onClick={() => openDetailModal(params.data)}>Detail</button><button className="border-0 bg-transparent fw-semibold p-0" style={{ color: "var(--airmail-ink)", fontSize: ".78rem" }} onClick={() => openEditModal(params.data)}>Edit</button><button className="border-0 bg-transparent fw-semibold p-0" style={{ color: "#c8482a", fontSize: ".78rem" }} onClick={() => openDeleteModal(params.data)}>Hapus</button></div> },
  ], [boxCodeById, locationNameById, tripCodeById]);

  const activeCount = rows.filter((r) => !["completed", "confirmed", "cancelled"].includes(r.status)).length;
  const doneCount = rows.filter((r) => ["completed", "confirmed"].includes(r.status)).length;
  const returnCount = rows.filter((r) => r.is_round_trip || ["return_requested", "returning"].includes(r.status)).length;

  return (
    <AdminPageShell title="Manajemen Kiriman" subtitle="Kelola shipment dari pembuatan, perjalanan, sampai status akhir." actions={<ToolbarButton icon={Plus} variant="primary" onClick={openCreateModal}>Tambah Kiriman</ToolbarButton>}>
      <div className="row g-3 mb-4"><div className="col-12 col-md-4"><MetricCard icon={Package} label="Kiriman Aktif" value={activeCount} helper="Belum selesai" tone="primary" /></div><div className="col-12 col-md-4"><MetricCard icon={PackageCheck} label="Selesai" value={doneCount} helper="Confirmed/completed" /></div><div className="col-12 col-md-4"><MetricCard icon={RotateCcw} label="Retur/Round Trip" value={returnCount} helper="Kiriman balik" tone="warning" /></div></div>
      {(error || success) && <Alert variant={error ? "danger" : "success"} onClose={() => { setError(""); setSuccess(""); }} dismissible>{error || success}</Alert>}

      <AdminGridPanel
        title="Data Kiriman"
        description="Pantau pengiriman dari pembuatan, box, trip driver, sampai status akhir."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data shipment..."
        onRefresh={loadData}
        fileName="admin-shipments.csv"
        gridProps={{ suppressCellFocus: true, getRowId: (params) => params.data.id }}
      />
      <Modal show={["create", "edit"].includes(modalMode)} onHide={closeModal} size="xl" centered scrollable><Form onSubmit={handleSubmit}><Modal.Header closeButton={!saving}><Modal.Title className="header-font fw-bold">{modalMode === "create" ? "Tambah Kiriman" : "Edit Kiriman"}</Modal.Title></Modal.Header><Modal.Body>{error && <Alert variant="danger">{error}</Alert>}<div className="row g-3"><div className="col-12 col-md-4"><Form.Label>Pengirim Terdaftar</Form.Label><Form.Select name="sender_id" value={form.sender_id} onChange={handleChange}><option value="">Manual / tidak pilih</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Form.Select></div><div className="col-12 col-md-4"><Form.Label>Nama Pengirim</Form.Label><Form.Control name="sender_name" value={form.sender_name} onChange={handleChange} required /></div><div className="col-12 col-md-4"><Form.Label>Telepon Pengirim</Form.Label><Form.Control name="sender_phone" value={form.sender_phone} onChange={handleChange} /></div><div className="col-12 col-md-4"><Form.Label>Penerima Terdaftar</Form.Label><Form.Select name="recipient_id" value={form.recipient_id} onChange={handleChange}><option value="">Manual / tidak pilih</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</Form.Select></div><div className="col-12 col-md-4"><Form.Label>Nama Penerima</Form.Label><Form.Control name="recipient_name" value={form.recipient_name} onChange={handleChange} required /></div><div className="col-12 col-md-4"><Form.Label>Telepon Penerima</Form.Label><Form.Control name="recipient_phone" value={form.recipient_phone} onChange={handleChange} /></div><div className="col-12 col-md-6"><Form.Label>Lokasi Asal</Form.Label><Form.Select name="origin_location_id" value={form.origin_location_id} onChange={handleChange} required><option value="">Pilih asal</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.code} — {l.name}</option>)}</Form.Select></div><div className="col-12 col-md-6"><Form.Label>Lokasi Tujuan</Form.Label><Form.Select name="destination_location_id" value={form.destination_location_id} onChange={handleChange} required><option value="">Pilih tujuan</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.code} — {l.name}</option>)}</Form.Select></div>{modalMode === "edit" && <><div className="col-12 col-md-4"><Form.Label>Status</Form.Label><Form.Select name="status" value={form.status} onChange={handleChange}>{SHIPMENT_STATUS.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</Form.Select></div><div className="col-12 col-md-4"><Form.Label>Lokasi Saat Ini</Form.Label><Form.Select name="current_location_id" value={form.current_location_id} onChange={handleChange}><option value="">Kosong</option>{locations.map((l) => <option key={l.id} value={l.id}>{l.code} — {l.name}</option>)}</Form.Select></div><div className="col-12 col-md-4"><Form.Label>Box Saat Ini</Form.Label><Form.Select name="current_box_id" value={form.current_box_id} onChange={handleChange}><option value="">Kosong</option>{boxes.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}</Form.Select></div><div className="col-12 col-md-4"><Form.Label>Trip Saat Ini</Form.Label><Form.Select name="current_driver_trip_id" value={form.current_driver_trip_id} onChange={handleChange}><option value="">Kosong</option>{driverTrips.map((t) => <option key={t.id} value={t.id}>{t.code}</option>)}</Form.Select></div><div className="col-12 col-md-8"><Form.Label>Kode Kiriman</Form.Label><Form.Control name="code" value={form.code} onChange={handleChange} /></div></>} {modalMode === "create" && <><div className="col-12 col-md-4"><Form.Label>Nama Item Pertama</Form.Label><Form.Control name="item_name" value={form.item_name} onChange={handleChange} placeholder="Opsional" /></div><div className="col-12 col-md-2"><Form.Label>Qty</Form.Label><Form.Control type="number" min={1} name="item_quantity" value={form.item_quantity} onChange={handleChange} /></div><div className="col-12 col-md-6"><Form.Label>Deskripsi Item</Form.Label><Form.Control name="item_description" value={form.item_description} onChange={handleChange} /></div></>}<div className="col-12 col-md-4 d-flex align-items-end"><Form.Check type="switch" name="is_round_trip" label="Round trip" checked={form.is_round_trip} onChange={handleChange} /></div><div className="col-12"><Form.Label>Catatan</Form.Label><Form.Control as="textarea" rows={3} name="notes" value={form.notes} onChange={handleChange} /></div></div></Modal.Body><Modal.Footer><Button variant="light" onClick={closeModal} disabled={saving}>Batal</Button><Button type="submit" disabled={saving} style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}>{saving ? "Menyimpan..." : "Simpan"}</Button></Modal.Footer></Form></Modal>
      <Modal show={modalMode === "detail"} onHide={closeModal} centered size="lg"><Modal.Header closeButton><Modal.Title className="header-font fw-bold">Detail Shipment</Modal.Title></Modal.Header><Modal.Body>{selectedRow && <div className="row g-3">{["code", "sender_name", "recipient_name", "origin_location_id", "destination_location_id", "current_location_id", "current_box_id", "current_driver_trip_id", "status", "is_round_trip", "created_at", "notes"].map((key) => <div className="col-12 col-md-6" key={key}><div className="small text-muted">{humanize(key)}</div><div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>{key.endsWith("location_id") ? (selectedRow[key.replace("_id", "")]?.name || locationNameById.get(selectedRow[key]) || "-") : key === "current_box_id" ? (selectedRow.currentBox?.code || boxCodeById.get(selectedRow[key]) || "-") : key === "current_driver_trip_id" ? (selectedRow.currentDriverTrip?.code || tripCodeById.get(selectedRow[key]) || "-") : key.includes("_at") ? formatDateTime(selectedRow[key]) : key === "is_round_trip" ? (selectedRow[key] ? "Ya" : "Tidak") : String(selectedRow[key] ?? "-")}</div></div>)}</div>}</Modal.Body></Modal>
      <Modal show={modalMode === "delete"} onHide={closeModal} centered><Modal.Header closeButton={!saving}><Modal.Title className="header-font fw-bold">Hapus Shipment?</Modal.Title></Modal.Header><Modal.Body>{error && <Alert variant="danger">{error}</Alert>}<p className="mb-0">Shipment <strong>{selectedRow?.code}</strong> akan dihapus permanen. Pastikan bukan data operasional aktif.</p></Modal.Body><Modal.Footer><Button variant="light" onClick={closeModal} disabled={saving}>Batal</Button><Button variant="danger" onClick={handleDelete} disabled={saving}>{saving ? "Menghapus..." : "Ya, Hapus"}</Button></Modal.Footer></Modal>
    </AdminPageShell>
  );
}
