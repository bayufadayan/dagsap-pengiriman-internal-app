import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { Box, Boxes, Package, Plus } from "lucide-react";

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
import {
  createAdminBox,
  deleteAdminBox,
  getAdminBoxes,
  getAdminLocations,
  getApiErrorMessage,
  unwrapRows,
  updateAdminBox,
} from "../api/adminApi";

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

function toDateTimeInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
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
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const locationNameById = useMemo(
    () => new Map(locations.map((location) => [location.id, `${location.code || "-"} — ${location.name}`])),
    [locations],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [boxesResponse, locationsResponse] = await Promise.all([
        getAdminBoxes(),
        getAdminLocations({ is_active: true }),
      ]);

      setRows(unwrapRows(boxesResponse));
      setLocations(unwrapRows(locationsResponse));
    } catch (error) {
      setPageError(getApiErrorMessage(error, "Gagal mengambil data box."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  function resetModal() {
    setModalMode(null);
    setSelectedRow(null);
    setForm(EMPTY_FORM);
    setModalError("");
  }

  function openCreateModal() {
    setSelectedRow(null);
    setForm(EMPTY_FORM);
    setModalMode("create");
    setModalError("");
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
    setModalError("");
  }

  function openDetailModal(row) {
    setSelectedRow(row);
    setModalMode("detail");
    setModalError("");
  }

  function openDeleteModal(row) {
    setSelectedRow(row);
    setModalMode("delete");
    setModalError("");
  }

  function closeModal() {
    if (!saving) resetModal();
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleRowAction(label, row) {
    if (label === "Detail") openDetailModal(row);
    if (label === "Edit") openEditModal(row);
    if (label === "Hapus") openDeleteModal(row);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");

    try {
      if (modalMode === "create") {
        await createAdminBox({
          location_id: form.location_id,
          box_date: form.box_date,
          notes: form.notes.trim() || null,
        });
        setSuccess("Box berhasil dibuat.");
      }

      if (modalMode === "edit" && selectedRow) {
        await updateAdminBox(selectedRow.id, {
          location_id: form.location_id,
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
      resetModal();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menyimpan data box."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteAdminBox(selectedRow.id);
      await loadData();
      resetModal();
      setSuccess("Box berhasil dihapus.");
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menghapus box."));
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
        minWidth: 220,
        valueGetter: (params) =>
          params.data?.location?.name ||
          locationNameById.get(params.data?.location_id) ||
          "-",
      },
      {
        headerName: "Tanggal",
        field: "box_date",
        minWidth: 145,
        valueFormatter: (params) => formatDate(params.value),
      },
      {
        headerName: "Status",
        field: "status",
        minWidth: 140,
        cellRenderer: (params) => <StatusBadge value={params.value} />,
      },
      {
        headerName: "Dikunci",
        field: "locked_at",
        minWidth: 180,
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Pickup",
        field: "picked_up_at",
        minWidth: 180,
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Selesai",
        field: "completed_at",
        minWidth: 180,
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Catatan",
        field: "notes",
        minWidth: 240,
        valueFormatter: (params) => params.value || "-",
      },
      {
        headerName: "Aksi",
        pinned: "right",
        minWidth: 235,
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

  const openCount = rows.filter((row) => row.status === "open").length;
  const activeCount = rows.filter(
    (row) => !["completed", "cancelled"].includes(row.status),
  ).length;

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
          <AdminMetricCard
            icon={Box}
            label="Box Open"
            value={openCount}
            helper="Masih bisa diisi"
            tone="warning"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={Package}
            label="Box Aktif"
            value={activeCount}
            helper="Belum completed/cancelled"
            tone="primary"
          />
        </div>
      </div>

      {(pageError || success) && (
        <Alert
          variant={pageError ? "danger" : "success"}
          onClose={() => {
            setPageError("");
            setSuccess("");
          }}
          dismissible
        >
          {pageError || success}
        </Alert>
      )}

      <AdminDataGrid
        title="Data Box"
        description="Pantau box harian, lokasi, status lock, pickup, dan completion."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data box..."
        emptyLabel="Belum ada box yang dibuat."
        onRefresh={loadData}
        fileName="admin-boxes.csv"
      />

      <Modal
        show={["create", "edit"].includes(modalMode)}
        onHide={closeModal}
        size="lg"
        centered
        scrollable
        backdrop={saving ? "static" : true}
      >
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title className="header-font fw-bold">
              {modalMode === "create" ? "Buat Box" : "Edit Box"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {modalError && <Alert variant="danger">{modalError}</Alert>}

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Form.Label>Lokasi</Form.Label>
                <Form.Select
                  name="location_id"
                  value={form.location_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih lokasi</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} — {location.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Tanggal Box</Form.Label>
                <Form.Control
                  type="date"
                  name="box_date"
                  value={form.box_date}
                  onChange={handleChange}
                  required
                />
              </div>

              {modalMode === "edit" && (
                <>
                  <div className="col-12 col-md-6">
                    <Form.Label>Status</Form.Label>
                    <Form.Select name="status" value={form.status} onChange={handleChange}>
                      {BOX_STATUS.map((status) => (
                        <option key={status} value={status}>
                          {humanize(status)}
                        </option>
                      ))}
                    </Form.Select>
                  </div>

                  <div className="col-12 col-md-6">
                    <Form.Label>Waktu Dikunci</Form.Label>
                    <Form.Control
                      type="datetime-local"
                      name="locked_at"
                      value={form.locked_at}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <Form.Label>Waktu Pickup</Form.Label>
                    <Form.Control
                      type="datetime-local"
                      name="picked_up_at"
                      value={form.picked_up_at}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <Form.Label>Waktu Selesai</Form.Label>
                    <Form.Control
                      type="datetime-local"
                      name="completed_at"
                      value={form.completed_at}
                      onChange={handleChange}
                    />
                  </div>
                </>
              )}

              <div className="col-12">
                <Form.Label>Catatan</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                />
              </div>
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="light" onClick={closeModal} disabled={saving}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saving}
              style={{ backgroundColor: "var(--airmail-mid)", borderColor: "var(--airmail-mid)" }}
            >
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
              {[
                ["Kode", selectedRow.code],
                [
                  "Lokasi",
                  selectedRow.location?.name || locationNameById.get(selectedRow.location_id),
                ],
                ["Tanggal Box", formatDate(selectedRow.box_date)],
                ["Status", humanize(selectedRow.status)],
                ["Dikunci", formatDateTime(selectedRow.locked_at)],
                ["Pickup", formatDateTime(selectedRow.picked_up_at)],
                ["Selesai", formatDateTime(selectedRow.completed_at)],
                ["Catatan", selectedRow.notes],
              ].map(([label, value]) => (
                <div className="col-12 col-md-6" key={label}>
                  <div className="small text-muted">{label}</div>
                  <div className="fw-semibold" style={{ color: "var(--airmail-ink)" }}>
                    {value || "-"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>

      <Modal
        show={modalMode === "delete"}
        onHide={closeModal}
        centered
        backdrop={saving ? "static" : true}
      >
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Hapus Box?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <p className="mb-0">
            Box <strong>{selectedRow?.code}</strong> akan dihapus permanen. Backend akan menolak jika
            box masih terhubung dengan data operasional yang tidak dapat dihapus.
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
