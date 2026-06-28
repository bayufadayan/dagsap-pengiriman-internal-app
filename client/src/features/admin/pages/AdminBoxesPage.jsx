import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { Box, Boxes, Package, Plus } from "lucide-react";

import axiosInstance from "@/lib/api/axiosInstance";
import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDate,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";

const BOX_STATUS = ["open", "locked", "picked_up", "completed", "cancelled"];

const EMPTY_FORM = {
  location_id: "",
  box_date: new Date().toISOString().slice(0, 10),
  status: "open",
  locked_at: "",
  picked_up_at: "",
  completed_at: "",
  notes: "",
};

function normalizeRows(response) {
  const data = response?.data?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  return [];
}

function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  return error?.response?.data?.message || error?.message || fallback;
}

function toDateTimeInput(value) {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function fromDateTimeInput(value) {
  return value ? new Date(value).toISOString() : null;
}

export default function AdminBoxesPage() {
  const [rows, setRows] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const locationNameById = useMemo(
    () => new Map(locations.map((l) => [l.id, `${l.code || "-"} — ${l.name}`])),
    [locations],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [boxesResponse, locationsResponse] = await Promise.all([
        axiosInstance.get("/boxes", { params: { page: 1, limit: 100 } }),
        axiosInstance.get("/locations", { params: { page: 1, limit: 100, is_active: true } }),
      ]);
      setRows(normalizeRows(boxesResponse));
      setLocations(normalizeRows(locationsResponse));
    } catch (err) {
      setError(getErrorMessage(err, "Gagal mengambil data box."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  function openCreateModal() {
    setSelectedRow(null);
    setForm(EMPTY_FORM);
    setModalMode("create");
    setError("");
    setSuccess("");
  }

  function openEditModal(row) {
    setSelectedRow(row);
    setForm({
      location_id: row.location_id || row.location?.id || "",
      box_date: row.box_date || new Date().toISOString().slice(0, 10),
      status: row.status || "open",
      locked_at: toDateTimeInput(row.locked_at),
      picked_up_at: toDateTimeInput(row.picked_up_at),
      completed_at: toDateTimeInput(row.completed_at),
      notes: row.notes || "",
    });
    setModalMode("edit");
    setError("");
    setSuccess("");
  }

  function openDetailModal(row) {
    setSelectedRow(row);
    setModalMode("detail");
    setError("");
    setSuccess("");
  }

  function openDeleteModal(row) {
    setSelectedRow(row);
    setModalMode("delete");
    setError("");
    setSuccess("");
  }

  function closeModal() {
    if (saving) return;
    setModalMode(null);
    setSelectedRow(null);
    setForm(EMPTY_FORM);
  }

  function handleRowAction(label, row) {
    if (label === "Detail") openDetailModal(row);
    if (label === "Edit") openEditModal(row);
    if (label === "Hapus") openDeleteModal(row);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (modalMode === "create") {
        await axiosInstance.post("/boxes", {
          location_id: form.location_id,
          box_date: form.box_date,
          notes: form.notes.trim() || null,
        });
        setSuccess("Box berhasil dibuat.");
      }
      if (modalMode === "edit" && selectedRow) {
        await axiosInstance.patch(`/boxes/${selectedRow.id}`, {
          location_id: form.location_id || undefined,
          box_date: form.box_date,
          status: form.status,
          locked_at: fromDateTimeInput(form.locked_at),
          picked_up_at: fromDateTimeInput(form.picked_up_at),
          completed_at: fromDateTimeInput(form.completed_at),
          notes: form.notes.trim() || null,
        });
        setSuccess("Box berhasil diperbarui.");
      }
      await loadData();
      setModalMode(null);
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menyimpan data box."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;
    setSaving(true);
    setError("");
    try {
      await axiosInstance.delete(`/boxes/${selectedRow.id}`);
      await loadData();
      setModalMode(null);
      setSuccess("Box berhasil dihapus.");
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menghapus box."));
    } finally {
      setSaving(false);
    }
  }

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode Box", field: "code", pinned: "left", minWidth: 210 },
      {
        headerName: "Lokasi",
        field: "location_id",
        minWidth: 210,
        valueGetter: (p) => p.data?.location?.name || locationNameById.get(p.data?.location_id) || "-",
      },
      {
        headerName: "Tanggal",
        field: "box_date",
        minWidth: 150,
        valueFormatter: (p) => formatDate(p.value),
      },
      {
        headerName: "Status",
        field: "status",
        minWidth: 140,
        cellRenderer: (p) => <StatusBadge value={p.value} />,
      },
      {
        headerName: "Dikunci",
        field: "locked_at",
        minWidth: 180,
        valueFormatter: (p) => formatDateTime(p.value),
      },
      {
        headerName: "Pickup",
        field: "picked_up_at",
        minWidth: 180,
        valueFormatter: (p) => formatDateTime(p.value),
      },
      {
        headerName: "Selesai",
        field: "completed_at",
        minWidth: 180,
        valueFormatter: (p) => formatDateTime(p.value),
      },
      { headerName: "Catatan", field: "notes", minWidth: 220, valueFormatter: (p) => p.value || "-" },
      {
        headerName: "Aksi",
        pinned: "right",
        minWidth: 200,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: (params) => (
          <RowActions onAction={(label) => handleRowAction(label, params.data)} />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locationNameById],
  );

  const openCount = rows.filter((r) => r.status === "open").length;
  const activeCount = rows.filter((r) => !["completed", "cancelled"].includes(r.status)).length;

  return (
    <AdminPageShell
      title="Manajemen Box"
      subtitle="Kelola box harian per lokasi, status lock, pickup, dan completion."
      actions={
        <PrimaryButton icon={Plus} onClick={openCreateModal}>
          Buat Box
        </PrimaryButton>
      }
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AdminMetricCard icon={Boxes} label="Total Box" value={rows.length} helper="Semua box" />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard icon={Box} label="Box Open" value={openCount} helper="Masih bisa diisi" tone="warning" />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard icon={Package} label="Box Aktif" value={activeCount} helper="Belum completed/cancelled" tone="primary" />
        </div>
      </div>

      {(error || success) && (
        <Alert
          variant={error ? "danger" : "success"}
          onClose={() => {
            setError("");
            setSuccess("");
          }}
          dismissible
        >
          {error || success}
        </Alert>
      )}

      <AdminDataGrid
        title="Data Box"
        description="Pantau box harian, lokasi asal, status lock, pickup, dan completion."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data box..."
        emptyLabel="Belum ada box yang dibuat."
        onRefresh={loadData}
        fileName="admin-boxes.csv"
      />

      <Modal show={["create", "edit"].includes(modalMode)} onHide={closeModal} size="lg" centered scrollable>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title className="header-font fw-bold">
              {modalMode === "create" ? "Buat Box" : "Edit Box"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Form.Label>Lokasi</Form.Label>
                <Form.Select name="location_id" value={form.location_id} onChange={handleChange} required>
                  <option value="">Pilih lokasi</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.code} — {l.name}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <div className="col-12 col-md-6">
                <Form.Label>Tanggal Box</Form.Label>
                <Form.Control type="date" name="box_date" value={form.box_date} onChange={handleChange} required />
              </div>
              {modalMode === "edit" && (
                <>
                  <div className="col-12 col-md-6">
                    <Form.Label>Status</Form.Label>
                    <Form.Select name="status" value={form.status} onChange={handleChange}>
                      {BOX_STATUS.map((s) => (
                        <option key={s} value={s}>
                          {humanize(s)}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                  <div className="col-12 col-md-6">
                    <Form.Label>Locked At</Form.Label>
                    <Form.Control type="datetime-local" name="locked_at" value={form.locked_at} onChange={handleChange} />
                  </div>
                  <div className="col-12 col-md-6">
                    <Form.Label>Picked Up At</Form.Label>
                    <Form.Control type="datetime-local" name="picked_up_at" value={form.picked_up_at} onChange={handleChange} />
                  </div>
                  <div className="col-12 col-md-6">
                    <Form.Label>Completed At</Form.Label>
                    <Form.Control type="datetime-local" name="completed_at" value={form.completed_at} onChange={handleChange} />
                  </div>
                </>
              )}
              <div className="col-12">
                <Form.Label>Catatan</Form.Label>
                <Form.Control as="textarea" rows={3} name="notes" value={form.notes} onChange={handleChange} />
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={closeModal} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" disabled={saving} style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}>
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={modalMode === "detail"} onHide={closeModal} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="header-font fw-bold">Detail Box</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRow && (
            <div className="row g-3">
              {["code", "location_id", "box_date", "status", "locked_at", "picked_up_at", "completed_at", "notes"].map((key) => (
                <div className="col-12 col-md-6" key={key}>
                  <div className="small text-muted">{humanize(key)}</div>
                  <div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>
                    {key === "location_id"
                      ? selectedRow.location?.name || locationNameById.get(selectedRow[key]) || "-"
                      : key.includes("_at")
                        ? formatDateTime(selectedRow[key])
                        : key === "box_date"
                          ? formatDate(selectedRow[key])
                          : String(selectedRow[key] ?? "-")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>

      <Modal show={modalMode === "delete"} onHide={closeModal} centered>
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Hapus Box?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <p className="mb-0">
            Box <strong>{selectedRow?.code}</strong> akan dihapus. Backend akan menolak jika box masih dipakai
            data lain.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={closeModal} disabled={saving}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={saving}>
            {saving ? "Menghapus..." : "Ya, Hapus"}
          </Button>
        </Modal.Footer>
      </Modal>
    </AdminPageShell>
  );
}