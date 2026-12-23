import "./AdminDataGrid.css";

import { themeQuartz } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { useMemo } from "react";

export default function AdminDataGrid({ rows, columns, isLoading = false, onRowClicked, onSortChanged, fillHeight = true }) {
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

  const defaultColDef = { sortable: true, resizable: true, minWidth: 140 };

  return (
    <div className={`admin-data-grid${fillHeight ? " admin-data-grid--fill" : ""}`} role="region" aria-label="Tabel data admin" tabIndex={0}>
      <AgGridReact
        theme={gridTheme}
        rowData={rows}
        columnDefs={columns}
        defaultColDef={defaultColDef}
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
  );
}
