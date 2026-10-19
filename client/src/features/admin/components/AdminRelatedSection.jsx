import { useCallback, useMemo } from "react";
import { Link } from "react-router-dom";

import { getAdminRelated } from "../api/adminMasterApi";
import AdminMasterTable from "./AdminMasterTable";

export default function AdminRelatedSection({ kind, id, relation, label }) {
  const filters = useMemo(() => ({ relation }), [relation]);
  const loadData = useCallback((params, options) => getAdminRelated(kind, id, params, options), [kind, id]);
  const columns = [
    {
      headerName: "Kode / Nama",
      minWidth: 210, sortable: false,
      valueGetter: (params) => params.data?.code ?? params.data?.name ?? params.data?.item_name ?? params.data?.id,
    },
    { field: "status", headerName: "Status", minWidth: 135, sortable: false },
    { field: "created_at", headerName: "Dibuat pada", minWidth: 185, sortable: false, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString("id-ID") : "-" },
    {
      headerName: "Buka",
      sortable: false,
      maxWidth: 125,
      cellRenderer: (params) => {
        if (!params.data) return null;
        let path = null;
        if (kind === "location" && relation === "users") path = `/admin/users/${params.data.id}`;
        if (["origin_shipments", "destination_shipments", "current_shipments", "created_shipments", "sent_shipments", "received_shipments"].includes(relation)) {
          path = `/admin/shipments/${params.data.id}`;
        }
        if (relation === "boxes") path = `/admin/boxes/${params.data.id}`;
        if (["outgoing_trips", "incoming_trips", "driver_trips", "helper_trips"].includes(relation)) {
          path = `/admin/driver-trips/${params.data.id}`;
        }
        if (relation === "tracking") path = `/admin/tracking?actor_id=${encodeURIComponent(id)}`;
        return path ? <Link className="btn btn-sm btn-outline-primary" to={path}>Lihat</Link> : <span className="text-muted" title="Detail entitas akan tersedia pada fase operasional">Tahap berikutnya</span>;
      },
    },
  ];
  return (
    <section className="admin-master__panel" aria-label={label}>
      <h2>{label}</h2>
      <AdminMasterTable columns={columns} loadData={loadData} filters={filters} emptyMessage={`Belum ada data untuk ${label.toLowerCase()}.`} />
    </section>
  );
}
