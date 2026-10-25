import "./AdminUpdateDetailPage.css";

import { useState } from "react";
import { useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getAdminUpdate } from "../api/updatesApi";
import AdminUpdateActions from "../components/AdminUpdateActions";
import UpdateContent from "../components/UpdateContent";
import UpdateState from "../components/UpdateState";
import {
  CONTENT_SECTIONS,
  formatUpdateTime,
  getEffectiveState,
  UPDATE_STATES,
} from "../helper/updatesHelper";
import useUpdateRequest from "../hooks/useUpdateRequest";

export default function AdminUpdateDetailPage() {
  const { id } = useParams();
  const [revision, setRevision] = useState(0);
  const result = useUpdateRequest(getAdminUpdate, id, revision);
  const update = result.data;
  return (
    <div className="admin-update-detail-page">
      <PageHeader
        title={update?.title ?? "Detail Pembaruan"}
        description={update ? `v${update.version}` : "Konten dan pengaturan publikasi pembaruan."}
        breadcrumbs={[{ label: "Manajemen Pembaruan", to: "/admin/updates" }, { label: "Detail" }]}
      />
      {result.isLoading || result.error ? (
        <UpdateState
          isLoading={result.isLoading}
          error={result.error}
          onRetry={() => setRevision((value) => value + 1)}
        />
      ) : (
        update && (
          <>
            <section className="admin-update-detail-page__panel">
              <h2>Informasi publikasi</h2>
              <dl>
                {[
                  ["Status efektif", UPDATE_STATES[getEffectiveState(update)]],
                  ["Status tersimpan", update.status],
                  [
                    "Target role",
                    update.content.target_roles
                      .map((role) =>
                        role === "all"
                          ? "Semua Role"
                          : CONTENT_SECTIONS.find(({ key }) => key === role)?.label,
                      )
                      .join(", "),
                  ],
                  ["Publikasi / rencana", formatUpdateTime(update.publish_at)],
                  ["Pembuat", update.created_by?.name ?? update.created_by?.id],
                  ["Dibuat", formatUpdateTime(update.created_at)],
                  ["Diubah", formatUpdateTime(update.updated_at)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <AdminUpdateActions
                key={`${id}:${revision}`}
                update={update}
                onChanged={() => setRevision((value) => value + 1)}
              />
            </section>
            <article className="admin-update-detail-page__panel">
              <h2>Isi pembaruan</h2>
              <UpdateContent key={id} content={update.content} />
            </article>
          </>
        )
      )}
    </div>
  );
}
