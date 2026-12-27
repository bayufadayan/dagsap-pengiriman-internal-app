import "./AdminDataGrid.css";

import { themeQuartz } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

export default function AdminDataGrid({ rows, columns, isLoading = false, onRowClicked, onSortChanged, fillHeight = true, }) {
  const [search, setSearch] = useState("");
  const gridTheme = useMemo(() => themeQuartz.withParams({
    accentColor: "#1d72b8",
    backgroundColor: "#ffffff",
    foregroundColor: "#17324f",
    headerBackgroundColor: "#edf3f8",
    headerTextColor: "#17324f",
    borderColor: "#d8e2eb",
    fontFamily: '"DM Sans", "Segoe UI", sans-serif',
    fontSize: 13,
    spacing: 8,
  }), []);

  const defaultColDef = {
    sortable: true,
    resizable: true,
    minWidth: 140,
    filterParams: { debounceMs: 0 },
    getQuickFilterText: (params) => {
      const formatted = params.api.getCellValue({ rowNode: params.node, colKey: params.column, useFormatter: true });
      return [params.value, formatted].filter((value) => value != null).join(" ");
    },
  };
  const filterableColumns = useMemo(() => columns.map((column) => ({
    ...column,
    filter: column.filter ?? Boolean(column.field || column.valueGetter),
  })), [columns]);

  return (
    <div className={`admin-data-grid${fillHeight ? " admin-data-grid--fill" : ""}`} role="region" aria-label="Tabel data admin" tabIndex={0}>
      <div className="admin-data-grid__search">
        <label className="admin-data-grid__search-field">
          <Search size={16} aria-hidden="true" />
          <span className="visually-hidden">Cari dalam tabel</span>
          <input
            type="search"
            className="form-control"
            placeholder="Cari dalam tabel..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      <div className="admin-data-grid__grid">
        <AgGridReact
          theme={gridTheme}
          rowData={rows}
          columnDefs={filterableColumns}
          defaultColDef={defaultColDef}
          quickFilterText={search}
          loading={isLoading}
          domLayout="autoHeight"
          rowHeight={48}
          headerHeight={46}
          suppressCellFocus={false}
          onRowClicked={onRowClicked}
          onSortChanged={onSortChanged}
          overlayNoRowsTemplate="<span>Belum ada data yang cocok dengan filter.</span>"
        />
      </div>
    </div>
  );
}
