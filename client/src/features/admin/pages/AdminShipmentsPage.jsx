import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";
import { Package, PackageCheck, Plus, RotateCcw } from "lucide-react";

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
  createAdminShipment,
  completeAdminShipment,
  deleteAdminShipment,
  getAdminBoxes,
  getAdminDriverTrips,
  getAdminLocations,
  getAdminShipments,
  getAdminUsers,
  getApiErrorMessage,
  unwrapRows,
  updateAdminShipment,
} from "../api/adminApi";

const SHIPMENT_STATUS = [
  "pending",
  "at_origin",
  "boxed",
  "ready_for_pickup",
  "picked_up",
  "in_transit",
  "at_location",
  "delivered",
  "confirmed",
  "completed",
  "return_requested",
  "returning",
  "cancelled",
];

const EMPTY_FORM = {
  code: "",
  shipment_category: "document",
  sender_id: "",
  sender_name: "",
  sender_phone: "",
  recipient_id: "",
  recipient_name: "",
  recipient_alias: "",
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

export default function AdminShipmentsPage() {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [driverTrips, setDriverTrips] = useState([]);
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
  const boxCodeById = useMemo(() => new Map(boxes.map((box) => [box.id, box.code])), [boxes]);
  const tripCodeById = useMemo(
    () => new Map(driverTrips.map((trip) => [trip.id, trip.code])),
    [driverTrips],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [shipmentsResponse, usersResponse, locationsResponse, boxesResponse, tripsResponse] =
        await Promise.all([
          getAdminShipments(),
          getAdminUsers(),
          getAdminLocations({ is_active: true }),
          getAdminBoxes(),
          getAdminDriverTrips(),
        ]);

      setRows(unwrapRows(shipmentsResponse));
      setUsers(unwrapRows(usersResponse));
      setLocations(unwrapRows(locationsResponse));
      setBoxes(unwrapRows(boxesResponse));
      setDriverTrips(unwrapRows(tripsResponse));
    } catch (error) {
      setPageError(getApiErrorMessage(error, "Gagal mengambil data shipment."));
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
      code: row.code || "",
      shipment_category: row.shipment_category || "document",
      sender_id: row.sender_id || "",
      sender_name: row.sender_name || "",
      sender_phone: row.sender_phone || "",
      recipient_id: row.recipient_id || "",
      recipient_name: row.recipient_name || "",
      recipient_alias: row.recipient_alias || "",
      recipient_phone: row.recipient_phone || "",
      origin_location_id: row.origin_location_id || row.originLocation?.id || "",
      destination_location_id: row.destination_location_id || row.destinationLocation?.id || "",
      current_location_id: row.current_location_id || row.currentLocation?.id || "",
      current_box_id: row.current_box_id || row.currentBox?.id || "",
      current_driver_trip_id: row.current_driver_trip_id || row.currentDriverTrip?.id || "",
      status: row.status || "pending",
      is_round_trip: Boolean(row.is_round_trip),
      notes: row.notes || "",
      item_name: "",
      item_quantity: 1,
      item_description: "",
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

  function openCompleteModal(row) {
    setSelectedRow(row);
    setModalMode("complete");
    setModalError("");
    setSuccess("");
  }

  function closeModal() {
    if (!saving) resetModal();
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    if (name === "sender_id") {
      const selectedUser = users.find((user) => user.id === value);
      setForm((current) => ({
        ...current,
        sender_id: value,
        sender_name: selectedUser?.name || current.sender_name,
        sender_phone: selectedUser?.phone || current.sender_phone,
      }));
      return;
    }

    if (name === "recipient_id") {
      const selectedUser = users.find((user) => user.id === value);
      setForm((current) => ({
        ...current,
        recipient_id: value,
        recipient_name: selectedUser?.name || current.recipient_name,
        recipient_phone: selectedUser?.phone || current.recipient_phone,
      }));
      return;
    }

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleRowAction(label, row) {
    if (label === "Detail") openDetailModal(row);
    if (label === "Edit") openEditModal(row);
    if (label === "Selesaikan pesanan") openCompleteModal(row);
    if (label === "Hapus") openDeleteModal(row);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");

    try {
      if (modalMode === "create") {
        const items = form.item_name.trim()
          ? [
            {
              item_name: form.item_name.trim(),
              quantity: Number(form.item_quantity || 1),
              description: form.item_description.trim() || null,
            },
          ]
          : [];

        await createAdminShipment({
          shipment_category: form.shipment_category,
          sender_id: form.sender_id || null,
          sender_name: form.sender_name.trim(),
          sender_phone: form.sender_phone.trim() || null,
          recipient_id: form.recipient_id || null,
          recipient_name: form.recipient_name.trim(),
          recipient_alias: form.recipient_alias.trim() || "",
          recipient_phone: form.recipient_phone.trim() || null,
          origin_location_id: form.origin_location_id,
          destination_location_id: form.destination_location_id,
          is_round_trip: Boolean(form.is_round_trip),
          parent_shipment_id: null,
          notes: form.notes.trim() || null,
          items,
        });
        setSuccess("Shipment berhasil dibuat.");
      }

      if (modalMode === "edit" && selectedRow) {
        await updateAdminShipment(selectedRow.id, {
          code: form.code.trim() || undefined,
          sender_id: form.sender_id || null,
          sender_name: form.sender_name.trim(),
          sender_phone: form.sender_phone.trim() || null,
          recipient_id: form.recipient_id || null,
          recipient_name: form.recipient_name.trim(),
          recipient_phone: form.recipient_phone.trim() || null,
          origin_location_id: form.origin_location_id,
          destination_location_id: form.destination_location_id,
          current_location_id: form.current_location_id || null,
          current_box_id: form.current_box_id || null,
          current_driver_trip_id: form.current_driver_trip_id || null,
          status: form.status,
          is_round_trip: Boolean(form.is_round_trip),
          notes: form.notes.trim() || null,
        });
        setSuccess("Shipment berhasil diperbarui.");
      }

      await loadData();
      resetModal();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menyimpan shipment."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedRow) return;

    setSaving(true);
    setModalError("");

    try {
      await deleteAdminShipment(selectedRow.id);
      await loadData();
      resetModal();
      setSuccess("Shipment berhasil dihapus.");
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menghapus shipment."));
    } finally {
      setSaving(false);
    }
  }

  async function handleComplete() {
    if (!selectedRow) return;

    setSaving(true);
    setModalError("");

    try {
      await completeAdminShipment(selectedRow.id, {
        notes: "Shipment diselesaikan oleh admin melalui halaman manajemen kiriman.",
      });
      await loadData();
      resetModal();
      setSuccess(`Shipment ${selectedRow.code || ""} berhasil diselesaikan.`);
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Gagal menyelesaikan shipment."));
    } finally {
      setSaving(false);
    }
  }

  const columnDefs = useMemo(
    () => [
      { headerName: "Kode", field: "code", pinned: "left", minWidth: 210 },
      {
        headerName: "Kategori",
        field: "shipment_category",
        minWidth: 135,
        valueFormatter: (params) => humanize(params.value),
      },
      { headerName: "Pengirim", field: "sender_name", minWidth: 190 },
      { headerName: "Penerima", field: "recipient_name", minWidth: 190 },
      {
        headerName: "Asal",
        field: "origin_location_id",
        minWidth: 220,
        valueGetter: (params) =>
          params.data?.originLocation?.name ||
          locationNameById.get(params.data?.origin_location_id) ||
          "-",
      },
      {
        headerName: "Tujuan",
        field: "destination_location_id",
        minWidth: 220,
        valueGetter: (params) =>
          params.data?.destinationLocation?.name ||
          locationNameById.get(params.data?.destination_location_id) ||
          "-",
      },
      {
        headerName: "Lokasi Saat Ini",
        field: "current_location_id",
        minWidth: 220,
        valueGetter: (params) =>
          params.data?.currentLocation?.name ||
          locationNameById.get(params.data?.current_location_id) ||
          "-",
      },
      {
        headerName: "Box",
        field: "current_box_id",
        minWidth: 175,
        valueGetter: (params) =>
          params.data?.currentBox?.code || boxCodeById.get(params.data?.current_box_id) || "-",
      },
      {
        headerName: "Trip",
        field: "current_driver_trip_id",
        minWidth: 175,
        valueGetter: (params) =>
          params.data?.currentDriverTrip?.code ||
          tripCodeById.get(params.data?.current_driver_trip_id) ||
          "-",
      },
      {
        headerName: "Status",
        field: "status",
        minWidth: 160,
        cellRenderer: (params) => <StatusBadge value={params.value} />,
      },
      {
        headerName: "Round Trip",
        field: "is_round_trip",
        minWidth: 130,
        cellRenderer: (params) => (
          <StatusBadge
            value={params.value ? "returning" : "pending"}
            label={params.value ? "Ya" : "Tidak"}
          />
        ),
      },
      {
        headerName: "Dibuat",
        field: "created_at",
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
        width: 82,
        minWidth: 82,
        maxWidth: 82,
        sortable: false,
        filter: false,
        floatingFilter: false,
        cellRenderer: (params) => (
          <RowActions
            compact
            labels={["Detail", "Edit", "Selesaikan pesanan", "Hapus"]}
            disabledLabels={
              ["completed", "cancelled"].includes(params.data?.status)
                ? ["Selesaikan pesanan"]
                : []
            }
            onAction={(label) => handleRowAction(label, params.data)}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [boxCodeById, locationNameById, tripCodeById],
  );

  const activeCount = rows.filter(
    (row) => !["completed", "confirmed", "cancelled"].includes(row.status),
  ).length;
  const doneCount = rows.filter((row) => ["completed", "confirmed"].includes(row.status)).length;
  const returnCount = rows.filter(
    (row) => row.is_round_trip || ["return_requested", "returning"].includes(row.status),
  ).length;

  return (
    <AdminPageShell
      title="Manajemen Kiriman"
      subtitle="Kelola shipment dari pembuatan, perjalanan, sampai status akhir."
      actions={
        <PrimaryButton icon={Plus} onClick={openCreateModal}>
          Tambah Kiriman
        </PrimaryButton>
      }
    >
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={Package}
            label="Kiriman Aktif"
            value={activeCount}
            helper="Belum selesai"
            tone="primary"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={PackageCheck}
            label="Selesai"
            value={doneCount}
            helper="Confirmed/completed"
          />
        </div>
        <div className="col-12 col-md-4">
          <AdminMetricCard
            icon={RotateCcw}
            label="Retur/Round Trip"
            value={returnCount}
            helper="Kiriman balik"
            tone="warning"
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
        title="Data Kiriman"
        description="Pantau pengiriman dari pembuatan, box, trip driver, sampai status akhir."
        rowData={rows}
        columnDefs={columnDefs}
        loading={loading}
        loadingLabel="Mengambil data shipment..."
        emptyLabel="Belum ada shipment yang terdaftar."
        onRefresh={loadData}
        fileName="admin-shipments.csv"
      />

      <Modal
        show={["create", "edit"].includes(modalMode)}
        onHide={closeModal}
        size="xl"
        centered
        scrollable
        backdrop={saving ? "static" : true}
      >
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton={!saving}>
            <Modal.Title className="header-font fw-bold">
              {modalMode === "create" ? "Tambah Kiriman" : "Edit Kiriman"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {modalError && <Alert variant="danger">{modalError}</Alert>}

            <div className="row g-3">
              {modalMode === "create" && (
                <div className="col-12 col-md-4">
                  <Form.Label>Kategori Kiriman</Form.Label>
                  <Form.Select
                    name="shipment_category"
                    value={form.shipment_category}
                    onChange={handleChange}
                  >
                    <option value="document">Dokumen</option>
                    <option value="goods">Barang</option>
                  </Form.Select>
                </div>
              )}

              {modalMode === "edit" && (
                <div className="col-12 col-md-4">
                  <Form.Label>Kode Kiriman</Form.Label>
                  <Form.Control name="code" value={form.code} onChange={handleChange} />
                </div>
              )}

              <div className="col-12 col-md-4">
                <Form.Label>Pengirim Terdaftar</Form.Label>
                <Form.Select name="sender_id" value={form.sender_id} onChange={handleChange}>
                  <option value="">Manual / tidak pilih</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.employee_id || "-"} — {user.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="col-12 col-md-4">
                <Form.Label>Nama Pengirim</Form.Label>
                <Form.Control
                  name="sender_name"
                  value={form.sender_name}
                  onChange={handleChange}
                  required
                  minLength={2}
                />
              </div>

              <div className="col-12 col-md-4">
                <Form.Label>Telepon Pengirim</Form.Label>
                <Form.Control
                  name="sender_phone"
                  value={form.sender_phone}
                  onChange={handleChange}
                />
              </div>

              <div className="col-12 col-md-4">
                <Form.Label>Penerima Terdaftar</Form.Label>
                <Form.Select
                  name="recipient_id"
                  value={form.recipient_id}
                  onChange={handleChange}
                >
                  <option value="">Manual / tidak pilih</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.employee_id || "-"} — {user.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="col-12 col-md-4">
                <Form.Label>Nama Penerima</Form.Label>
                <Form.Control
                  name="recipient_name"
                  value={form.recipient_name}
                  onChange={handleChange}
                  required
                  minLength={2}
                />
              </div>

              {modalMode === "create" && (
                <div className="col-12 col-md-4">
                  <Form.Label>Alias Penerima</Form.Label>
                  <Form.Control
                    name="recipient_alias"
                    value={form.recipient_alias}
                    onChange={handleChange}
                    placeholder="Opsional"
                  />
                </div>
              )}

              <div className="col-12 col-md-4">
                <Form.Label>Telepon Penerima</Form.Label>
                <Form.Control
                  name="recipient_phone"
                  value={form.recipient_phone}
                  onChange={handleChange}
                />
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Lokasi Asal</Form.Label>
                <Form.Select
                  name="origin_location_id"
                  value={form.origin_location_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih asal</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} — {location.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="col-12 col-md-6">
                <Form.Label>Lokasi Tujuan</Form.Label>
                <Form.Select
                  name="destination_location_id"
                  value={form.destination_location_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih tujuan</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.code} — {location.name}
                    </option>
                  ))}
                </Form.Select>
              </div>

              {modalMode === "edit" && (
                <>
                  <div className="col-12 col-md-4">
                    <Form.Label>Status</Form.Label>
                    <Form.Select name="status" value={form.status} onChange={handleChange}>
                      {SHIPMENT_STATUS.map((status) => (
                        <option key={status} value={status}>
                          {humanize(status)}
                        </option>
                      ))}
                    </Form.Select>
                  </div>

                  <div className="col-12 col-md-4">
                    <Form.Label>Lokasi Saat Ini</Form.Label>
                    <Form.Select
                      name="current_location_id"
                      value={form.current_location_id}
                      onChange={handleChange}
                    >
                      <option value="">Kosong</option>
                      {locations.map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.code} — {location.name}
                        </option>
                      ))}
                    </Form.Select>
                  </div>

                  <div className="col-12 col-md-4">
                    <Form.Label>Box Saat Ini</Form.Label>
                    <Form.Select
                      name="current_box_id"
                      value={form.current_box_id}
                      onChange={handleChange}
                    >
                      <option value="">Kosong</option>
                      {boxes.map((box) => (
                        <option key={box.id} value={box.id}>
                          {box.code}
                        </option>
                      ))}
                    </Form.Select>
                  </div>

                  <div className="col-12 col-md-4">
                    <Form.Label>Trip Saat Ini</Form.Label>
                    <Form.Select
                      name="current_driver_trip_id"
                      value={form.current_driver_trip_id}
                      onChange={handleChange}
                    >
                      <option value="">Kosong</option>
                      {driverTrips.map((trip) => (
                        <option key={trip.id} value={trip.id}>
                          {trip.code}
                        </option>
                      ))}
                    </Form.Select>
                  </div>
                </>
              )}

              {modalMode === "create" && form.shipment_category === "goods" && (
                <>
                  <div className="col-12 col-md-5">
                    <Form.Label>Nama Item Pertama</Form.Label>
                    <Form.Control
                      name="item_name"
                      value={form.item_name}
                      onChange={handleChange}
                      placeholder="Contoh: Sparepart Mesin"
                    />
                  </div>
                  <div className="col-12 col-md-2">
                    <Form.Label>Qty</Form.Label>
                    <Form.Control
                      type="number"
                      min={1}
                      name="item_quantity"
                      value={form.item_quantity}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-5">
                    <Form.Label>Deskripsi Item</Form.Label>
                    <Form.Control
                      name="item_description"
                      value={form.item_description}
                      onChange={handleChange}
                    />
                  </div>
                </>
              )}

              <div className="col-12 col-md-4 d-flex align-items-end">
                <Form.Check
                  type="switch"
                  name="is_round_trip"
                  label="Round trip"
                  checked={form.is_round_trip}
                  onChange={handleChange}
                />
              </div>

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
          <Modal.Title className="header-font fw-bold">Detail Shipment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRow && (
            <div className="row g-3">
              {[
                ["Kode", selectedRow.code],
                ["Kategori", humanize(selectedRow.shipment_category)],
                ["Pengirim", selectedRow.sender_name],
                ["Penerima", selectedRow.recipient_name],
                ["Alias Penerima", selectedRow.recipient_alias],
                [
                  "Lokasi Asal",
                  selectedRow.originLocation?.name ||
                  locationNameById.get(selectedRow.origin_location_id),
                ],
                [
                  "Lokasi Tujuan",
                  selectedRow.destinationLocation?.name ||
                  locationNameById.get(selectedRow.destination_location_id),
                ],
                [
                  "Lokasi Saat Ini",
                  selectedRow.currentLocation?.name ||
                  locationNameById.get(selectedRow.current_location_id),
                ],
                [
                  "Box Saat Ini",
                  selectedRow.currentBox?.code || boxCodeById.get(selectedRow.current_box_id),
                ],
                [
                  "Trip Saat Ini",
                  selectedRow.currentDriverTrip?.code ||
                  tripCodeById.get(selectedRow.current_driver_trip_id),
                ],
                ["Status", humanize(selectedRow.status)],
                ["Round Trip", selectedRow.is_round_trip ? "Ya" : "Tidak"],
                ["Dibuat", formatDateTime(selectedRow.created_at)],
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
        show={modalMode === "complete"}
        onHide={closeModal}
        centered
        backdrop={saving ? "static" : true}
      >
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Selesaikan Pesanan?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <p className="mb-0">
            Shipment <strong>{selectedRow?.code}</strong> akan ditandai selesai. Status shipment
            akan berubah menjadi <strong>Completed</strong>.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={closeModal} disabled={saving}>
            Batal
          </Button>
          <Button variant="success" onClick={handleComplete} disabled={saving}>
            {saving ? "Menyelesaikan..." : "Ya, Selesaikan"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={modalMode === "delete"}
        onHide={closeModal}
        centered
        backdrop={saving ? "static" : true}
      >
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="header-font fw-bold">Hapus Shipment?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <p className="mb-0">
            Shipment <strong>{selectedRow?.code}</strong> akan dihapus permanen. Pastikan bukan data
            operasional aktif dan tidak terhubung dengan histori penting.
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
