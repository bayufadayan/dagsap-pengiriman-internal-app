import "./UpdateDetailPage.css";

import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getUpdate } from "../api/updatesApi";
import UpdateContent from "../components/UpdateContent";
import UpdateReadButton from "../components/UpdateReadButton";
import UpdateState from "../components/UpdateState";
import { formatUpdateTime } from "../helper/updatesHelper";
import useUpdateRequest from "../hooks/useUpdateRequest";

export default function UpdateDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [retry, setRetry] = useState(0);
  const result = useUpdateRequest(getUpdate, id, retry);
  const update = result.data;
  const back = /^\/updates(?:\?|$)/.test(location.state?.updatesBack ?? "")
    ? location.state.updatesBack
    : "/updates";

  function handleBack () {
    window.history.back();
  }

  return (
    <div className="update-detail-page">
      <PageHeader
        title={update?.title ?? "Detail Pembaruan"}
        description={
          update
            ? `v${update.version} · ${formatUpdateTime(update.publish_at)}`
            : "Informasi pembaruan aplikasi SPID."
        }
        breadcrumbs={[{ label: "Pembaruan SPID", to: back }, { label: `Notes v${update?.version}` }]}
        onBack={handleBack}
      />
      {result.isLoading || result.error ? (
        <UpdateState
          isLoading={result.isLoading}
          error={result.error}
          onRetry={result.status === 404 ? undefined : () => setRetry((value) => value + 1)}
        />
      ) : (
        update && (
          <article className="update-detail-page__article">
            <UpdateContent key={id} content={update.content} />
            <footer>
              <UpdateReadButton key={id} update={update} />
            </footer>
          </article>
        )
      )}
    </div>
  );
}
