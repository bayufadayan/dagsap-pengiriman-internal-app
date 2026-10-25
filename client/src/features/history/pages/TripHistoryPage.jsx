import "./TripHistoryPage.css";

import { useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";

import HistoryBoxCard from "../components/HistoryBoxCard";
import HistoryBoxModal from "../components/HistoryBoxModal";
import HistoryFilters from "../components/HistoryFilters";
import HistoryPagination from "../components/HistoryPagination";
import HistoryProofModal from "../components/HistoryProofModal";
import HistoryState from "../components/HistoryState";
import HistoryTabs from "../components/HistoryTabs";
import useHistory from "../hooks/useHistory";

export default function TripHistoryPage() {
  const { user } = useAuth();
  const canExecutive = user?.roles?.includes("driver") && user.driver_access === "executive_driver";
  const history = useHistory("trips", canExecutive);
  const type =
    canExecutive && history.search.get("type") === "executive" ? "executive" : "standard";
  const [selectedBox, setSelectedBox] = useState(null);
  const [proofEntry, setProofEntry] = useState(null);
  const filtered = Boolean(history.query.q || history.query.date_from || history.query.date_to);
  return (
    <div className="history-page trip-history-page">
      <PageHeader
        title="Riwayat Trip"
        description="Trip standard yang Anda ikuti sebagai driver atau kenek."
      />
      {canExecutive && (
        <HistoryTabs
          tabs={[
            { value: "standard", label: "Standard" },
            { value: "executive", label: "Executive" },
          ]}
          active={type}
          onChange={(type) => history.updateQuery({ type })}
        />
      )}
      {type === "standard" && (
        <HistoryFilters history={history} searchLabel="Cari kode trip atau box" />
      )}
      <section
        id="history-results"
        role={canExecutive ? "tabpanel" : undefined}
        aria-labelledby={canExecutive ? `history-tab-${type}` : undefined}
        aria-label={!canExecutive ? "Daftar riwayat trip" : undefined}
        aria-busy={history.isLoading}
        tabIndex={0}
      >
        {type === "executive" ? (
          <div className="history-executive-state" role="status">
            <strong>Riwayat Executive belum tersedia</strong>
            <p>
              Halaman ini akan tersedia pada pengembangan berikutnya. Riwayat Standard dapat dilihat
              melalui tab Standard.
            </p>
          </div>
        ) : (
          <>
            {history.isLoading || history.error || !history.data?.rows?.length ? (
              <HistoryState
                isLoading={history.isLoading}
                error={history.error}
                onRetry={history.retry}
                filtered={filtered}
                emptyMessage={
                  history.query.page > 1
                    ? "Tidak ada riwayat di halaman ini."
                    : "Belum ada trip standard selesai."
                }
              />
            ) : (
              <div className="history-box-grid">
                {history.data.rows.map((entry) => (
                  <HistoryBoxCard
                    key={entry.trip.id}
                    box={entry.box}
                    entry={entry}
                    onOpen={setSelectedBox}
                    onProof={setProofEntry}
                  />
                ))}
              </div>
            )}
            <HistoryPagination
              pagination={history.data?.pagination}
              page={history.query.page}
              disabled={history.isLoading}
              onChange={(page) => history.updateQuery({ page })}
            />
          </>
        )}
      </section>
      {selectedBox && (
        <HistoryBoxModal
          key={selectedBox.id}
          box={selectedBox}
          onClose={() => setSelectedBox(null)}
        />
      )}
      {proofEntry && <HistoryProofModal entry={proofEntry} onClose={() => setProofEntry(null)} />}
    </div>
  );
}
