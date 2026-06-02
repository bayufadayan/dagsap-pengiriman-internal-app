import { AgGridReact } from "ag-grid-react";
import { useMemo, useRef, useCallback, useState } from "react";
import "./AdminGridPanel.css";

export default function AdminGridPanel({
  title = "Data Management",
  description,
  toolbar,
  rowData = [],
  columnDefs = [],
  defaultColDef = {},
  paginationPageSize = 10,
  gridProps = {},
}) {
  const gridRef = useRef(null);
  const [density, setDensity] = useState("default");

  const densityMap = {
    compact: {
      rowHeight: 36,
      headerHeight: 42,
      floatingFiltersHeight: 38,
    },
    default: {
      rowHeight: 42,
      headerHeight: 48,
      floatingFiltersHeight: 40,
    },
    comfortable: {
      rowHeight: 52,
      headerHeight: 54,
      floatingFiltersHeight: 44,
    },
  };

  const activeDensity = densityMap[density] ?? densityMap.default;

  const applyQuickFilter = useCallback((value) => {
    gridRef.current?.api?.setGridOption("quickFilterText", value || "");
  }, []);

  const exportCsv = useCallback(() => {
    gridRef.current?.api?.exportDataAsCsv({
      fileName: `admin-data-${new Date().toISOString().slice(0, 10)}.csv`,
    });
  }, []);

  const mergedDefaultColDef = useMemo(
    () => ({
      flex: 1,
      minWidth: 140,
      sortable: true,
      filter: true,
      floatingFilter: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      suppressHeaderMenuButton: false,
      ...defaultColDef,
    }),
    [defaultColDef],
  );

  const defaultToolbar = (
    <div className="admin-grid-toolbar-inner">
      <div className="admin-grid-heading">
        <h6 className="admin-grid-title mb-0">{title}</h6>

        <p className="admin-grid-description mb-0">
          {description ?? `${rowData.length} data tersedia`}
        </p>
      </div>

      <div className="admin-grid-actions">
        <input
          type="text"
          className="form-control form-control-sm admin-grid-search"
          placeholder="Cari data..."
          onChange={(e) => applyQuickFilter(e.target.value)}
        />

        <div className="admin-grid-density-group" aria-label="Grid density">
          <button
            type="button"
            className={`admin-grid-density-btn ${density === "compact" ? "active" : ""}`}
            onClick={() => setDensity("compact")}
          >
            Compact
          </button>

          <button
            type="button"
            className={`admin-grid-density-btn ${density === "default" ? "active" : ""}`}
            onClick={() => setDensity("default")}
          >
            Default
          </button>

          <button
            type="button"
            className={`admin-grid-density-btn ${density === "comfortable" ? "active" : ""}`}
            onClick={() => setDensity("comfortable")}
          >
            Comfort
          </button>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary btn-sm admin-grid-export-btn"
          onClick={exportCsv}
        >
          Export CSV
        </button>
      </div>
    </div>
  );

  return (
    <section className="admin-grid-panel">
      <div className="admin-grid-card">
        <div className="admin-grid-toolbar">{toolbar ?? defaultToolbar}</div>

        <div className="admin-grid-body">
          <div className="ag-theme-quartz admin-grid-theme">
            <AgGridReact
              ref={gridRef}
              rowData={rowData}
              columnDefs={columnDefs}
              defaultColDef={mergedDefaultColDef}
              pagination
              paginationPageSize={paginationPageSize}
              paginationPageSizeSelector={[10, 20, 50, 100]}
              rowHeight={activeDensity.rowHeight}
              headerHeight={activeDensity.headerHeight}
              floatingFiltersHeight={activeDensity.floatingFiltersHeight}
              animateRows
              rowSelection="single"
              domLayout="normal"
              {...gridProps}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
