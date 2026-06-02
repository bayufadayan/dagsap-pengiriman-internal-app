import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import { useMemo, useRef, useCallback, useState } from "react";

export default function AdminGridPanel({
  toolbar,
  rowData = [],
  columnDefs = [],
  defaultColDef = {},
  paginationPageSize = 10,
  gridProps = {},
}) {
  const gridRef = useRef(null);
  const [density, setDensity] = useState("normal");

  const onGridReady = useCallback(() => {}, []);

  const applyQuickFilter = useCallback((value) => {
    gridRef.current?.api?.setGridOption("quickFilterText", value || "");
  }, []);

  const exportCsv = useCallback(() => {
    gridRef.current?.api?.exportDataAsCsv();
  }, []);

  const openColumnsPanel = useCallback(() => {
    const api = gridRef.current?.api;
    if (!api) return;
    const isOpen = api.getOpenedToolPanel() === "columns";
    if (isOpen) {
      api.closeToolPanel();
    } else {
      api.openToolPanel("columns");
    }
  }, []);

  const mergedDefaultColDef = useMemo(
    () => ({
      flex: 1,
      minWidth: 120,
      sortable: true,
      filter: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      suppressHeaderMenuButton: true,
      ...defaultColDef,
    }),
    [defaultColDef],
  );

  // density presets
  const densityMap = {
    compact: { rowHeight: 36, headerHeight: 40 },
    normal: { rowHeight: 52, headerHeight: 54 },
    comfortable: { rowHeight: 68, headerHeight: 72 },
  };

  const { rowHeight, headerHeight } = densityMap[density] ?? densityMap.normal;

  const defaultToolbar = (
    <div className="d-flex align-items-center w-100">
      <div className="admin-grid-search-wrap me-3">
        <input
          onChange={(e) => applyQuickFilter(e.target.value)}
          type="text"
          className="form-control form-control-sm admin-grid-search"
          placeholder="Cari..."
        />
      </div>
      <div className="ms-auto d-flex gap-2">
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={exportCsv}>
          Export CSV
        </button>
        <div className="btn-group">
          <button
            type="button"
            className={`btn btn-outline-secondary btn-sm ${density === "compact" ? "active" : ""}`}
            onClick={() => setDensity("compact")}
          >
            Compact
          </button>
          <button
            type="button"
            className={`btn btn-outline-secondary btn-sm ${density === "normal" ? "active" : ""}`}
            onClick={() => setDensity("normal")}
          >
            Default
          </button>
          <button
            type="button"
            className={`btn btn-outline-secondary btn-sm ${density === "comfortable" ? "active" : ""}`}
            onClick={() => setDensity("comfortable")}
          >
            Comfortable
          </button>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={openColumnsPanel}
        >
          Columns
        </button>
      </div>
    </div>
  );

  return (
    <div className="card border-0 shadow-sm rounded-4 flex-grow-1 d-flex flex-column overflow-hidden admin-grid-card">
      <div className="admin-grid-toolbar">{toolbar ?? defaultToolbar}</div>
      <div className="card-body p-0 d-flex flex-column flex-grow-1" style={{ minHeight: 0 }}>
        <div
          className="ag-theme-quartz admin-grid-theme flex-grow-1 w-100"
          style={{ height: "100%" }}
        >
          <AgGridReact
            ref={gridRef}
            onGridReady={onGridReady}
            rowData={rowData}
            columnDefs={columnDefs}
            defaultColDef={{ floatingFilter: true, ...mergedDefaultColDef }}
            pagination
            paginationPageSize={paginationPageSize}
            domLayout="normal"
            rowHeight={rowHeight}
            headerHeight={headerHeight}
            animateRows
            sideBar={{
              toolPanels: [
                {
                  id: "columns",
                  labelDefault: "Columns",
                  labelKey: "columns",
                  toolPanel: "agColumnsToolPanel",
                },
              ],
              defaultToolPanel: "",
            }}
            {...gridProps}
          />
        </div>
      </div>
    </div>
  );
}
