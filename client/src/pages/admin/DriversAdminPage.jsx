import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { Truck } from "lucide-react";
import { useMemo } from "react";
import { Breadcrumb } from "react-bootstrap";

const driverRows = [
  {
    name: "Ahmad Fauzi",
    phone: "081234567801",
    vehicle: "Motor",
    plateNumber: "B 1234 XYZ",
    zone: "Jakarta Selatan",
    totalDeliveries: 142,
    status: "ACTIVE",
  },
  {
    name: "Budi Santoso",
    phone: "081234567802",
    vehicle: "Motor",
    plateNumber: "B 5678 ABC",
    zone: "Jakarta Timur",
    totalDeliveries: 98,
    status: "ACTIVE",
  },
  {
    name: "Cahya Permana",
    phone: "081234567803",
    vehicle: "Mobil Pick-up",
    plateNumber: "B 9012 DEF",
    zone: "Jakarta Barat",
    totalDeliveries: 76,
    status: "ON_DUTY",
  },
  {
    name: "Dedi Kurniawan",
    phone: "081234567804",
    vehicle: "Motor",
    plateNumber: "B 3456 GHI",
    zone: "Jakarta Utara",
    totalDeliveries: 211,
    status: "ACTIVE",
  },
  {
    name: "Eko Prasetyo",
    phone: "081234567805",
    vehicle: "Motor",
    plateNumber: "B 7890 JKL",
    zone: "Jakarta Pusat",
    totalDeliveries: 55,
    status: "INACTIVE",
  },
  {
    name: "Fajar Wibowo",
    phone: "081234567806",
    vehicle: "Mobil Pick-up",
    plateNumber: "B 2345 MNO",
    zone: "Depok",
    totalDeliveries: 133,
    status: "ON_DUTY",
  },
  {
    name: "Gunawan Saputra",
    phone: "081234567807",
    vehicle: "Motor",
    plateNumber: "B 6789 PQR",
    zone: "Bekasi",
    totalDeliveries: 88,
    status: "ACTIVE",
  },
  {
    name: "Hendra Lesmana",
    phone: "081234567808",
    vehicle: "Motor",
    plateNumber: "B 0123 STU",
    zone: "Tangerang",
    totalDeliveries: 0,
    status: "INACTIVE",
  },
];

const STATUS_DRIVER_MAP = {
  ACTIVE: { label: "Tersedia", cls: "bg-success-subtle text-success" },
  ON_DUTY: { label: "Bertugas", cls: "bg-primary-subtle text-primary" },
  INACTIVE: { label: "Nonaktif", cls: "bg-secondary-subtle text-secondary" },
};

export default function DriversAdminPage() {
  const columnDefs = useMemo(
    () => [
      { field: "name", headerName: "Nama Driver", minWidth: 180 },
      { field: "phone", headerName: "Telepon", minWidth: 150 },
      { field: "vehicle", headerName: "Kendaraan", minWidth: 140 },
      { field: "plateNumber", headerName: "Plat Nomor", minWidth: 140 },
      { field: "zone", headerName: "Zona Tugas", minWidth: 160 },
      {
        field: "totalDeliveries",
        headerName: "Total Pengantaran",
        minWidth: 160,
        type: "numericColumn",
        valueFormatter: (params) => params.value.toLocaleString("id-ID"),
      },
      {
        field: "status",
        headerName: "Status",
        minWidth: 140,
        cellRenderer: (params) => {
          const config = STATUS_DRIVER_MAP[params.value] ?? {
            label: params.value,
            cls: "bg-light text-secondary",
          };
          return (
            <span className={`badge rounded-pill px-3 py-2 ${config.cls}`}>{config.label}</span>
          );
        },
      },
      {
        headerName: "Aksi",
        minWidth: 150,
        sortable: false,
        filter: false,
        cellRenderer: () => (
          <div className="d-flex gap-2">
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
    () => ({ flex: 1, sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <AdminLayout title="Manajemen Driver">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Driver</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-4 bg-success-subtle text-success"
                style={{ width: 48, height: 48 }}
              >
                <Truck size={24} />
              </div>
              <div>
                <h1 className="fs-5 fw-bold mb-0 text-dark">Data Driver</h1>
                <div className="text-secondary small">Kelola data driver pengantaran.</div>
              </div>
            </div>
            <button className="btn btn-primary fw-bold rounded-pill px-4">Tambah Driver</button>
          </div>
        </div>

        <AdminGridPanel
          rowData={driverRows}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
        />
      </div>
    </AdminLayout>
  );
}
