import AdminLayout from "@/layouts/AdminLayout";
import AdminGridPanel from "@/components/shared/data-grid/AdminGridPanel";
import { Users } from "lucide-react";
import { useMemo } from "react";
import { Breadcrumb } from "react-bootstrap";

const userRows = [
  { fullname: "Admin Application", email: "admin@spid.com", role: "ADMIN", phone: "081234567890" },
  { fullname: "Bayu Fadayan", email: "bayufadayan@gmail.com", role: "USER", phone: "085716042693" },
  { fullname: "Driver 1", email: "driver1@spid.com", role: "DRIVER", phone: "083210938475" },
  {
    fullname: "Muhamad User Dua",
    email: "muhamaduserdua@spid.com",
    role: "USER",
    phone: "085716042693",
  },
];

export default function UsersAdminPage() {
  const columnDefs = useMemo(
    () => [
      { field: "fullname", headerName: "Nama Lengkap", minWidth: 200 },
      { field: "email", headerName: "Email", minWidth: 220 },
      { field: "phone", headerName: "Telepon", minWidth: 150 },
      {
        field: "role",
        headerName: "Role Akses",
        minWidth: 150,
        cellRenderer: (params) => {
          const roleMap = {
            ADMIN: "bg-danger-subtle text-danger",
            DRIVER: "bg-warning-subtle text-warning-emphasis",
            USER: "bg-primary-subtle text-primary",
          };
          return (
            <span className={`badge rounded-pill px-3 py-2 ${roleMap[params.value]}`}>
              {params.value}
            </span>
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
            <button className="btn btn-outline-secondary btn-sm rounded-pill px-3">Edit</button>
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
    <AdminLayout title="Manajemen Pengguna">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Pengguna</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
                style={{ width: 48, height: 48 }}
              >
                <Users size={24} />
              </div>
              <div>
                <h1 className="fs-5 fw-bold mb-0 text-dark">Data Pengguna</h1>
                <div className="text-secondary small">Kelola data user, admin, dan driver.</div>
              </div>
            </div>
            <button className="btn btn-primary fw-bold rounded-pill px-4">Tambah Baru</button>
          </div>
        </div>

        <AdminGridPanel rowData={userRows} columnDefs={columnDefs} defaultColDef={defaultColDef} />
      </div>
    </AdminLayout>
  );
}
