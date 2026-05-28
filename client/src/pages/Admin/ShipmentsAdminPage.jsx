import AdminLayout from "@/layouts/AdminLayout";
import { Package, FileText, Truck, TimerReset, CircleCheckBig } from "lucide-react";
import { useMemo } from "react";
import { AgGridReact } from "ag-grid-react";
import { Breadcrumb } from "react-bootstrap";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";

const shipmentRows = [
  {
    shipmentId: "SHP-2026-0001",
    recipient: "PT Nusantara Logistik",
    origin: "Jakarta Selatan",
    destination: "Bandung",
    courier: "Bayu Fadayan",
    status: "Delivered",
    priority: "High",
    weight: "12.5 kg",
    updatedAt: "28 Mei 2026, 09:45",
  },
  {
    shipmentId: "SHP-2026-0002",
    recipient: "Kantor Cabang Surabaya",
    origin: "Jakarta Pusat",
    destination: "Surabaya",
    courier: "Rizky Pratama",
    status: "In Transit",
    priority: "Medium",
    weight: "8.2 kg",
    updatedAt: "28 Mei 2026, 10:12",
  },
  {
    shipmentId: "SHP-2026-0003",
    recipient: "Warehouse Semarang",
    origin: "Bekasi",
    destination: "Semarang",
    courier: "Dewi Lestari",
    status: "Waiting Pickup",
    priority: "Low",
    weight: "16.0 kg",
    updatedAt: "28 Mei 2026, 08:33",
  },
  {
    shipmentId: "SHP-2026-0004",
    recipient: "Customer VIP 014",
    origin: "Tangerang",
    destination: "Yogyakarta",
    courier: "Andi Saputra",
    status: "Delayed",
    priority: "High",
    weight: "3.4 kg",
    updatedAt: "28 Mei 2026, 11:05",
  },
  {
    shipmentId: "SHP-2026-0005",
    recipient: "Cabang Medan",
    origin: "Jakarta Barat",
    destination: "Medan",
    courier: "Sinta Maharani",
    status: "Delivered",
    priority: "Medium",
    weight: "21.7 kg",
    updatedAt: "28 Mei 2026, 07:58",
  },
];

export default function ShipmentsAdminPage() {
  const columnDefs = useMemo(
    () => [
      {
        field: "shipmentId",
        headerName: "Shipment ID",
        minWidth: 150,
        pinned: "left",
        lockPinned: true,
      },
      { field: "recipient", headerName: "Penerima", minWidth: 180 },
      { field: "origin", headerName: "Asal", minWidth: 140 },
      { field: "destination", headerName: "Tujuan", minWidth: 140 },
      {
        field: "courier",
        headerName: "Kurir",
        minWidth: 160,
        cellRenderer: (params) => (
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary fw-semibold"
              style={{ width: 30, height: 30, fontSize: 12 }}
            >
              {params.value
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
            </div>
            <span>{params.value}</span>
          </div>
        ),
      },
      {
        field: "status",
        headerName: "Status",
        minWidth: 160,
        cellRenderer: (params) => {
          const statusClassMap = {
            Delivered: "bg-success-subtle text-success",
            "In Transit": "bg-primary-subtle text-primary",
            "Waiting Pickup": "bg-warning-subtle text-warning-emphasis",
            Delayed: "bg-danger-subtle text-danger",
          };

          return (
            <span
              className={`badge rounded-pill px-3 py-2 ${statusClassMap[params.value] ?? "bg-secondary-subtle text-secondary"}`}
            >
              {params.value}
            </span>
          );
        },
      },
      {
        field: "priority",
        headerName: "Prioritas",
        minWidth: 120,
        cellRenderer: (params) => {
          const priorityClassMap = {
            High: "bg-danger-subtle text-danger",
            Medium: "bg-warning-subtle text-warning-emphasis",
            Low: "bg-success-subtle text-success",
          };

          return (
            <span
              className={`badge rounded-pill px-3 py-2 ${priorityClassMap[params.value] ?? "bg-secondary-subtle text-secondary"}`}
            >
              {params.value}
            </span>
          );
        },
      },
      { field: "weight", headerName: "Berat", minWidth: 110 },
      {
        field: "updatedAt",
        headerName: "Update Terakhir",
        minWidth: 180,
      },
      {
        headerName: "Aksi",
        minWidth: 140,
        sortable: false,
        filter: false,
        cellRenderer: () => (
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-outline-primary btn-sm rounded-pill px-3">
              Detail
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
              Edit
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const defaultColDef = useMemo(
    () => ({
      flex: 1,
      sortable: true,
      filter: true,
      resizable: true,
      floatingFilter: true,
      suppressHeaderMenuButton: true,
    }),
    [],
  );

  return (
    <AdminLayout title="Shipments">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Shipments</Breadcrumb.Item>
          </Breadcrumb>

          <div className="d-flex align-items-start align-items-md-center justify-content-between gap-3 flex-column flex-md-row">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
                style={{ width: 56, height: 56 }}
              >
                <Package size={28} />
              </div>

              <div>
                <div className="text-secondary small fw-medium">Admin Panel</div>
                <h1 className="h3 mb-0 fw-bold text-dark">Shipments</h1>
              </div>
            </div>

            <div className="d-flex gap-2 flex-wrap">
              <button type="button" className="btn btn-outline-secondary rounded-pill px-3">
                Export
              </button>
              <button type="button" className="btn btn-primary rounded-pill px-3">
                Tambah Shipment
              </button>
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-secondary small fw-medium">Total Shipment</div>
                  <div className="fs-3 fw-bold">128</div>
                </div>
                <FileText size={28} className="text-primary" />
              </div>
            </div>
          </div>
          <div className="col-12 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-secondary small fw-medium">In Transit</div>
                  <div className="fs-3 fw-bold">34</div>
                </div>
                <Truck size={28} className="text-primary" />
              </div>
            </div>
          </div>
          <div className="col-12 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-secondary small fw-medium">On Schedule</div>
                  <div className="fs-3 fw-bold">89%</div>
                </div>
                <CircleCheckBig size={28} className="text-success" />
              </div>
            </div>
          </div>
          <div className="col-12 col-md-3">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-secondary small fw-medium">Delay Alert</div>
                  <div className="fs-3 fw-bold">7</div>
                </div>
                <TimerReset size={28} className="text-warning" />
              </div>
            </div>
          </div>
        </div>

        <div
          className="card border-0 shadow-sm rounded-4 overflow-hidden flex-grow-1"
          style={{ minHeight: 0 }}
        >
          <div className="card-header bg-white border-0 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 px-4 py-3">
            <div>
              <div className="fw-semibold text-dark">Daftar Shipment</div>
              <div className="text-secondary small">
                Dummy data untuk tampilan awal dengan AG Grid.
              </div>
            </div>

            <div className="d-flex gap-2 align-items-center">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-light border-0">Search</span>
                <input
                  type="text"
                  className="form-control border-0 bg-light"
                  placeholder="Cari shipment..."
                />
              </div>
            </div>
          </div>

          <div className="card-body p-0 d-flex flex-column" style={{ minHeight: 0 }}>
            <div className="ag-theme-quartz flex-grow-1" style={{ height: 460, width: "100%" }}>
              <AgGridReact
                rowData={shipmentRows}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                pagination
                paginationPageSize={10}
                paginationPageSizeSelector={[10, 20, 50]}
                rowSelection="single"
                animateRows
                domLayout="normal"
              />
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
