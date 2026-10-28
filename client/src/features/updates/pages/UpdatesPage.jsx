import "./UpdatesPage.css";

import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getUpdates } from "../api/updatesApi";
import UpdatePagination from "../components/UpdatePagination";
import UpdateState from "../components/UpdateState";
import UpdateSummary from "../components/UpdateSummary";
import UpdateSummaryDialog from "../components/UpdateSummaryDialog";
import { formatUpdateTime, readUpdatesQuery } from "../helper/updatesHelper";
import useUpdateRequest from "../hooks/useUpdateRequest";

export default function UpdatesPage() {
  const [search, setSearch] = useSearchParams();
  const location = useLocation();
  const [retry, setRetry] = useState(0);
  const [summaryUpdate, setSummaryUpdate] = useState(null);
  const query = readUpdatesQuery(search);
  const result = useUpdateRequest(getUpdates, query, retry, 350);
  function changeQuery(changes) {
    setSearch(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value === "") next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  }

  return (
    <div className="updates-page">
      <PageHeader
        title="Pembaruan SPID"
        description="Catatan pengembangan dan perubahan aplikasi yang relevan untuk Anda."
      />
      <label className="updates-page__search mb-4">
        Cari versi atau judul
        <input
          type="search"
          className="form-control"
          maxLength={120}
          value={search.get("q") ?? ""}
          onChange={(event) => changeQuery({ q: event.target.value, page: "1" })}
          placeholder="Cari pembaruan"
        />
      </label>
      <section aria-label="Daftar pembaruan" aria-busy={result.isLoading}>
        {result.isLoading || result.error || !result.data?.rows.length ? (
          <UpdateState
            isLoading={result.isLoading}
            error={result.error}
            onRetry={() => setRetry((value) => value + 1)}
            emptyMessage={
              query.q
                ? "Tidak ada pembaruan yang cocok. Coba kata pencarian lain."
                : query.page > 1
                  ? "Tidak ada pembaruan di halaman ini. Kembali ke halaman sebelumnya."
                  : undefined
            }
          />
        ) : (
          <div className="updates-page__list">
            {result.data.rows.map((update, index) => (
              <article className="updates-page__entry" key={update.id}>
                <div className="updates-page__entry-content">
                  <div className="updates-page__meta">
                    {query.page === 1 && !query.q && index === 0 && <strong>Terbaru</strong>}
                    <span>v{update.version}</span>
                    <span style={{ color: "#435a70" }}>&bull;</span>
                    <time dateTime={update.publish_at}>{formatUpdateTime(update.publish_at)}</time>
                  </div>
                  <h2>{update.title}</h2>
                </div>
                <div className="updates-page__actions">
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    aria-label={`Lihat ringkasan ${update.title}`}
                    onClick={() => setSummaryUpdate(update)}
                  >
                    Lihat ringkasan
                  </button>
                  <Link
                    className="btn btn-primary stretched-link"
                    aria-label={`Lihat detail ${update.title}`}
                    to={`/updates/${update.id}`}
                    state={{ updatesBack: `/updates${location.search}` }}
                  >
                    Lihat detail
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {summaryUpdate && (
        <UpdateSummaryDialog label={summaryUpdate.title} onHide={() => setSummaryUpdate(null)}>
          <UpdateSummary content={summaryUpdate.content} />
        </UpdateSummaryDialog>
      )}
      {!result.isLoading && !result.error && (
        <UpdatePagination
          pagination={result.data?.pagination}
          onChange={(page) => changeQuery({ page: String(page) })}
        />
      )}
    </div>
  );
}
