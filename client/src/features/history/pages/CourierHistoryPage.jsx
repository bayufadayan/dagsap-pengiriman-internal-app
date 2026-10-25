import "./CourierHistoryPage.css";

import { useEffect, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";

import CourierHistoryCard from "../components/CourierHistoryCard";
import CourierHistoryModal from "../components/CourierHistoryModal";
import HistoryFilters from "../components/HistoryFilters";
import HistoryPagination from "../components/HistoryPagination";
import HistoryState from "../components/HistoryState";
import { groupCourierHistory } from "../helper/historyHelper";
import useHistory from "../hooks/useHistory";

export default function CourierHistoryPage() {
  const history = useHistory("courier");
  const [selectedRow, setSelectedRow] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const groups = groupCourierHistory(history.data?.rows ?? [], now);
  const filtered = Boolean(history.query.q || history.query.date_from || history.query.date_to);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="history-page courier-history-page">
      <PageHeader
        title="Riwayat Antar"
        description="Aktivitas penyerahan kiriman Anda, ditampilkan dalam waktu WIB."
      />
      <HistoryFilters history={history} searchLabel="Cari kode shipment atau penerima" />
      <div aria-busy={history.isLoading}>
        {history.isLoading || history.error || !history.data?.rows?.length ? (
          <HistoryState
            isLoading={history.isLoading}
            error={history.error}
            onRetry={history.retry}
            filtered={filtered}
            emptyMessage={
              history.query.page > 1
                ? "Tidak ada riwayat di halaman ini."
                : "Belum ada aktivitas penyerahan."
            }
          />
        ) : (
          groups.map((group) => (
            <section className="courier-history-group" key={group.date} aria-label={group.label}>
              <header>
                <h2>{group.label}</h2>
                <p>{group.rows.length} aktivitas pada halaman ini</p>
              </header>
              {group.isToday ? (
                <ol className="courier-history-timeline">
                  {group.rows.map((row) => (
                    <li key={row.courier_bag_id}>
                      <CourierHistoryCard row={row} onOpen={setSelectedRow} />
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="courier-history-grid">
                  {group.rows.map((row) => (
                    <CourierHistoryCard
                      key={row.courier_bag_id}
                      row={row}
                      onOpen={setSelectedRow}
                    />
                  ))}
                </div>
              )}
            </section>
          ))
        )}
        <HistoryPagination
          pagination={history.data?.pagination}
          page={history.query.page}
          disabled={history.isLoading}
          onChange={(page) => history.updateQuery({ page })}
        />
      </div>
      {selectedRow && (
        <CourierHistoryModal
          key={selectedRow.courier_bag_id}
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
        />
      )}
    </div>
  );
}
