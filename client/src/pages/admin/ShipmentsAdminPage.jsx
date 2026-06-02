import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { Package } from "lucide-react";
import { useMemo } from "react";
import { Breadcrumb } from "react-bootstrap";

const shipmentRows = [
  {
    shipmentId: "SPID-2026-0001",
    creator: "Bayu Fadayan",
    type: "Package",
    status: "COMPLETED",
    items: 2,
    routes: 1,
    date: "28 Mei 2026",
  },
  {
    shipmentId: "SPID-2026-0002",
    creator: "Rizky Pratama",
    type: "Document",
    status: "IN_TRANSIT",
    items: 1,
    routes: 2,
    date: "28 Mei 2026",
  },
  {
    shipmentId: "SPID-2026-0003",
    creator: "Dewi Lestari",
    type: "Package",
    status: "PENDING",
    items: 5,
    routes: 1,
    date: "29 Mei 2026",
  },
  {
    shipmentId: "SPID-2026-0004",
    creator: "Andi Saputra",
    type: "Package",
    status: "CANCELLED",
    items: 1,
    routes: 1,
    date: "29 Mei 2026",
  },
];

const STATUS_MAP = {
  COMPLETED: { label: "Selesai", cls: "bg-success-subtle text-success" },
  IN_TRANSIT: { label: "Di Perjalanan", cls: "bg-primary-subtle text-primary" },
  PENDING: { label: "Menunggu", cls: "bg-warning-subtle text-warning-emphasis" },
  CANCELLED: { label: "Dibatalkan", cls: "bg-danger-subtle text-danger" },
};

export default function ShipmentsAdminPage() {
  const columnDefs = useMemo(
    () => [
      { field: "shipmentId", headerName: "No. Resi (SPID)", minWidth: 160, pinned: "left" },
      { field: "creator", headerName: "Pembuat", minWidth: 180 },
      { field: "type", headerName: "Tipe", minWidth: 120 },
      { field: "items", headerName: "Jml Barang", minWidth: 120 },
      { field: "routes", headerName: "Tujuan", minWidth: 120 },
      {
        field: "status",
        headerName: "Status",
        minWidth: 160,
        cellRenderer: (params) => {
          const config = STATUS_MAP[params.value] ?? {
            label: params.value,
            cls: "bg-light text-secondary",
          };
          return (
            <span className={`badge rounded-pill px-3 py-2 ${config.cls}`}>{config.label}</span>
          );
        },
      },
      { field: "date", headerName: "Tanggal", minWidth: 150 },
      {
        headerName: "Aksi",
        minWidth: 120,
        sortable: false,
        filter: false,
        cellRenderer: () => (
          <button type="button" className="btn btn-outline-primary btn-sm rounded-pill px-3">
            Detail
          </button>
        ),
      },
    ],
    [],
  );

  const defaultColDef = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <AdminLayout title="Shipments">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Pengiriman</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
              style={{ width: 48, height: 48 }}
            >
              <Package size={24} />
            </div>
            <div>
              <h1 className="fs-5 fw-bold mb-0 text-dark">Data Pengiriman</h1>
              <div className="text-secondary small">Seluruh data resi di sistem.</div>
            </div>
          </div>
        </div>

        <AdminGridPanel rowData={shipmentRows} columnDefs={columnDefs} defaultColDef={defaultColDef} />
      </div>
    </AdminLayout>
  );
}
