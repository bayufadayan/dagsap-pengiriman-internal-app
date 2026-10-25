import "./AdminUpdateEditorPage.css";

import { useState } from "react";
import { useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminUpdate } from "../api/updatesApi";
import AdminUpdateForm from "../components/AdminUpdateForm";
import UpdateState from "../components/UpdateState";
import useUpdateRequest from "../hooks/useUpdateRequest";

export default function AdminUpdateEditorPage() {
  const { id } = useParams();
  const [retry, setRetry] = useState(0);
  const result = useUpdateRequest(getAdminUpdate, id ?? "", retry, 0, Boolean(id));
  const unavailable = result.data?.status === "withdrawn";
  return (
    <div className="admin-update-editor-page">
      <PageHeader
        title={id ? "Edit Pembaruan" : "Tambah Pembaruan"}
        description={
          id
            ? "Perbarui konten sesuai aturan status publikasi."
            : "Buat draft dengan nomor versi otomatis dari backend."
        }
        breadcrumbs={[
          { label: "Manajemen Pembaruan", to: "/admin/updates" },
          ...(id ? [{ label: "Detail", to: `/admin/updates/${id}` }] : []),
          { label: id ? "Edit" : "Tambah" },
        ]}
      />
      {result.isLoading || result.error ? (
        <UpdateState
          isLoading={result.isLoading}
          error={result.error}
          onRetry={() => setRetry((value) => value + 1)}
        />
      ) : unavailable ? (
        <UpdateState emptyMessage="Pembaruan yang telah ditarik hanya dapat dibaca dari halaman detail." />
      ) : (
        <AdminUpdateForm key={id ?? "new"} update={result.data} />
      )}
    </div>
  );
}
