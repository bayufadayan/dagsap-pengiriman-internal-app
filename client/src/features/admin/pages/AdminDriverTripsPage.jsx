import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { Plus, Route, Timer, Truck } from "lucide-react";

import AdminPageShell from "../components/AdminPageShell";
import AdminDataGrid, {
  AdminMetricCard,
  PrimaryButton,
  RowActions,
  StatusBadge,
  formatDateTime,
  humanize,
} from "../components/AdminDataGrid";
import {
  createAdminDriverTrip,
  deleteAdminDriverTrip,
  getAdminBoxes,
  getAdminDriverTrips,
  getAdminLocations,
  getAdminUsers,
  getAllUserRoleAssignments,
  getApiErrorMessage,
  unwrapRows,
  updateAdminDriverTrip,
} from "../api/adminApi";

const TRIP_STATUS = ["preparing", "departed", "arrived", "completed", "cancelled"];

const EMPTY_FORM = {
  driver_id: "",
  box_id: "",
  from_location_id: "",
  to_location_id: "",
  status: "preparing",
  departed_at: "",
  arrived_at: "",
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

function mergeUsersWithRoles(users, assignments) {
  const rolesByUserId = new Map();

  assignments.forEach((assignment) => {
    const userId = assignment.user_id || assignment.user?.id;
    if (!userId) return;
    if (!rolesByUserId.has(userId)) rolesByUserId.set(userId, []);
    rolesByUserId.get(userId).push(assignment.role);
  });

  return users.map((user) => ({
    ...user,
    roles: [
      ...new Set([
        user.role,
        ...(Array.isArray(user.roles) ? user.roles : []),
        ...(rolesByUserId.get(user.id) || []),
      ].filter(Boolean)),
    ],
  }));
}

export default function AdminDriverTripsPage() {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const drivers = useMemo(
    () =>
      users.filter(
        (user) => user.is_active !== false && (user.role === "driver" || user.roles?.includes("driver")),
      ),
    [users],
  );
  const userNameById = useMemo(() => new Map(users.map((user) => [user.id, user.name])), [users]);
  const boxCodeById = useMemo(() => new Map(boxes.map((box) => [box.id, box.code])), [boxes]);
  const locationNameById = useMemo(
    () => new Map(locations.map((location) => [location.id, `${location.code || "-"} — ${location.name}`])),
    [locations],
  );

  const availableBoxes = useMemo(
    () => boxes.filter((box) => !["completed", "cancelled"].includes(box.status)),
    [boxes],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [tripsResponse, usersResponse, assignmentsResponse, boxesResponse, locationsResponse] =
        await Promise.all([
          getAdminDriverTrips(),
          getAdminUsers(),
          getAllUserRoleAssignments(),
          getAdminBoxes(),
          getAdminLocations({ is_active: true }),
        ]);

      setRows(unwrapRows(tripsResponse));
      setUsers(
        mergeUsersWithRoles(unwrapRows(usersResponse), unwrapRows(assignmentsResponse)),
      );
      setBoxes(unwrapRows(boxesResponse));
      setLocations(unwrapRows(locationsResponse));
    } catch (error) {
      setPageError(getApiErrorMessage(error, "Gagal mengambil data trip driver."));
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
      driver_id: row.driver_id || row.driver?.id || "",
      box_id: row.box_id || row.box?.id || "",
      from_location_id: row.from_location_id || row.fromLocation?.id || "",
      to_location_id: row.to_location_id || row.toLocation?.id || "",
      status: row.status || "preparing",
      departed_at: toDateTimeInput(row.departed_at),
      arrived_at: toDateTimeInput(row.arrived_at),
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

    if (name === "box_id") {
      const box = boxes.find((item) => item.id === value);
      setForm((current) => ({
        ...current,
        box_id: value,
        from_location_id: box?.location_id || box?.location?.id || current.from_location_id,
      }));
      return;
    }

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
        await createAdminDriverTrip({
          driver_id: form.driver_id,
          box_id: form.box_id,
          from_location_id: form.from_location_id,
          to_location_id: form.to_location_id,
          notes: form.notes.trim() || null,
          shipments: [],
        });
        setSuccess("Trip driver berhasil dibuat.");
      }

      if (modalMode === "edit" && selectedRow) {
        await updateAdminDriverTrip(selectedRow.id, {
          driver_id: form.driver_id,
          box_id: form.box_id,
          from_location_id: form.from_location_id,
          to_location_id: form.to_location_id || null,
          status: form.status,
          departed_at: fromDateTimeInput(form.departed_at),
          arrived_at: fromDateTimeInput(form.arrived_at),
          completed_at: fromDateTimeInput(form.completed_at),
          notes: form.notes.trim() || null,
        });
        setSuccess("Trip driver berhasil diperbarui.");
      }

      await loadData();
      resetModal();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menyimpan trip driver."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteAdminDriverTrip(selectedRow.id);
      await loadData();
      resetModal();
      setSuccess("Trip driver berhasil dihapus.");
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menghapus trip driver."));
    } finally {
      setSaving(false);
    }
  }

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode Trip", field: "code", pinned: "left", minWidth: 210 },
      {
        headerName: "Driver",
        field: "driver_id",
        minWidth: 200,
        valueGetter: (params) =>
          params.data?.driver?.name || userNameById.get(params.data?.driver_id) || "-",
      },
      {
        headerName: "Box",
        field: "box_id",
        minWidth: 180,
        valueGetter: (params) =>
          params.data?.box?.code || boxCodeById.get(params.data?.box_id) || "-",
      },
      {
        headerName: "Dari",
        field: "from_location_id",
        minWidth: 220,
        valueGetter: (params) =>
          params.data?.fromLocation?.name ||
          locationNameById.get(params.data?.from_location_id) ||
          "-",
      },
      {
        headerName: "Tujuan",
        field: "to_location_id",
        minWidth: 220,
        valueGetter: (params) =>
          params.data?.toLocation?.name ||
          locationNameById.get(params.data?.to_location_id) ||
          "-",
      },
      {
        headerName: "Status",
        field: "status",
        minWidth: 145,
        cellRenderer: (params) => <StatusBadge value={params.value} />,
      },
      {
        headerName: "Berangkat",
        field: "departed_at",
        minWidth: 180,
        valueFormatter: (params) => formatDateTime(params.value),
      },
      {
        headerName: "Tiba",
        field: "arrived_at",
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
    [boxCodeById, locationNameById, userNameById],
  );

  const activeCount = rows.filter(
    (row) => !["completed", "cancelled"].includes(row.status),
  ).length;
  const departedCount = rows.filter((row) => row.status === "departed").length;
  const completedCount = rows.filter((row) => row.status === "completed").length;

  return (
    <AdminPageShell
      title="Manajemen Trip Driver"
      subtitle="Kelola penugasan driver, box, rute, serta waktu perjalanan."
      actions={
        <PrimaryButton icon={Plus} onClick={openCreateModal}>
          Buat Trip
        </PrimaryButton>
      }
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={Route}
            label="Trip Aktif"
            value={activeCount}
            helper="Belum selesai/cancelled"
            tone="primary"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={Truck}
            label="Dalam Perjalanan"
            value={departedCount}
            helper="Status departed"
            tone="warning"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={Timer}
            label="Trip Selesai"
            value={completedCount}
            helper="Status completed"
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
        title="Data Trip Driver"
        description="Pantau driver, box, rute, status, dan waktu perjalanan."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data trip driver..."
        emptyLabel="Belum ada trip driver yang dibuat."
        onRefresh={loadData}
        fileName="admin-driver-trips.csv"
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
              {modalMode === "create" ? "Buat Trip Driver" : "Edit Trip Driver"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {modalError && <Alert variant="danger">{modalError}</Alert>}

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Form.Label>Driver</Form.Label>
                <Form.Select
                  name="driver_id"
                  value={form.driver_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih driver</option>
                  {drivers.map((driver) => (
                    <option key={driver.id} value={driver.id}>
                      {driver.employee_id || "DRV"} — {driver.name}
                    </option>
                  ))}
                </Form.Select>
                {drivers.length === 0 && (
                  <Form.Text className="text-danger">
                    Belum ada user aktif yang memiliki role driver.
                  </Form.Text>
                )}
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Box</Form.Label>
                <Form.Select
                  name="box_id"
                  value={form.box_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih box</option>
                  {(modalMode === "edit" ? boxes : availableBoxes).map((box) => (
                    <option key={box.id} value={box.id}>
                      {box.code} — {humanize(box.status)}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Dari Lokasi</Form.Label>
                <Form.Select
                  name="from_location_id"
                  value={form.from_location_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih lokasi asal</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} — {location.name}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Lokasi asal harus sama dengan lokasi box.
                </Form.Text>
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Ke Lokasi</Form.Label>
                <Form.Select
                  name="to_location_id"
                  value={form.to_location_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih lokasi tujuan</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} — {location.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              {modalMode === "edit" && (
                <>
                  <div className="col-12 col-md-6">
                    <Form.Label>Status</Form.Label>
                    <Form.Select name="status" value={form.status} onChange={handleChange}>
                      {TRIP_STATUS.map((status) => (
                        <option key={status} value={status}>
                          {humanize(status)}
                        </option>
                      ))}
                    </Form.Select>
                  </div>

                  <div className="col-12 col-md-6">
                    <Form.Label>Berangkat</Form.Label>
                    <Form.Control
                      type="datetime-local"
                      name="departed_at"
                      value={form.departed_at}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <Form.Label>Tiba</Form.Label>
                    <Form.Control
                      type="datetime-local"
                      name="arrived_at"
                      value={form.arrived_at}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <Form.Label>Selesai</Form.Label>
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
          <Modal.Title className="header-font fw-bold">Detail Trip Driver</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRow && (
            <div className="row g-3">
              {[
                ["Kode", selectedRow.code],
                [
                  "Driver",
                  selectedRow.driver?.name || userNameById.get(selectedRow.driver_id),
                ],
                ["Box", selectedRow.box?.code || boxCodeById.get(selectedRow.box_id)],
                [
                  "Dari",
                  selectedRow.fromLocation?.name ||
                  locationNameById.get(selectedRow.from_location_id),
                ],
                [
                  "Tujuan",
                  selectedRow.toLocation?.name || locationNameById.get(selectedRow.to_location_id),
                ],
                ["Status", humanize(selectedRow.status)],
                ["Berangkat", formatDateTime(selectedRow.departed_at)],
                ["Tiba", formatDateTime(selectedRow.arrived_at)],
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
          <Modal.Title className="header-font fw-bold">Hapus Trip?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <p className="mb-0">
            Trip <strong>{selectedRow?.code}</strong> akan dihapus. Backend dapat menolak jika trip
            masih terhubung dengan shipment atau histori operasional.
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
