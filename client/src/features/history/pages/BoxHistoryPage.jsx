import "./BoxHistoryPage.css";

import { useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";
import PicBoxCard from "@/features/dashboard/components/pic/PicBoxCard";

import HistoryBoxModal from "../components/HistoryBoxModal";
import HistoryFilters from "../components/HistoryFilters";
import HistoryPagination from "../components/HistoryPagination";
import HistoryState from "../components/HistoryState";
import HistoryTabs from "../components/HistoryTabs";
import useHistory from "../hooks/useHistory";

export default function BoxHistoryPage() {
  const history = useHistory("boxes");
  const [selectedBox, setSelectedBox] = useState(null);
  const tab = history.search.get("tab") === "incoming" ? "incoming" : "outgoing";
  const category = history.data?.[tab];
  const page = history.query[`${tab}_page`];
  const filtered = Boolean(history.query.q || history.query.date_from || history.query.date_to);
  return (
    <div className="history-page box-history-page">
      <PageHeader
        title="Riwayat Box"
        description={
          history.data?.location
            ? `Box selesai di lokasi ${history.data.location.name}.`
            : "Telusuri box keluar dan masuk yang sudah selesai."
        }
      />
      <HistoryTabs
        tabs={[
          { value: "outgoing", label: "Box Keluar" },
          { value: "incoming", label: "Box Masuk" },
        ]}
        active={tab}
        onChange={(tab) => history.updateQuery({ tab })}
      />
      <HistoryFilters history={history} searchLabel="Cari kode atau nama box" />
      <section
        id="history-results"
        role="tabpanel"
        aria-labelledby={`history-tab-${tab}`}
        aria-busy={history.isLoading}
        tabIndex={0}
      >
        {history.isLoading || history.error || !category?.rows?.length ? (
          <HistoryState
            isLoading={history.isLoading}
            error={history.error}
            onRetry={history.retry}
            filtered={filtered}
            emptyMessage={
              page > 1 ? "Tidak ada riwayat di halaman ini." : "Belum ada riwayat box selesai."
            }
          />
        ) : (
          <div className="history-box-grid history-box-grid--pic">
            {category.rows.map((box) => (
              <PicBoxCard
                key={box.id}
                box={box}
                readOnly
                showOrigin={tab === "incoming"}
                onClick={setSelectedBox}
              />
            ))}
          </div>
        )}
        <HistoryPagination
          pagination={category?.pagination}
          page={page}
          disabled={history.isLoading}
          onChange={(value) => history.updateQuery({ [`${tab}_page`]: value })}
        />
      </section>
      {selectedBox && (
        <HistoryBoxModal
          key={selectedBox.id}
          box={selectedBox}
          onClose={() => setSelectedBox(null)}
        />
      )}
    </div>
  );
}
