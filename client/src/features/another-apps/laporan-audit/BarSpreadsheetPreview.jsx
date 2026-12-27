import { useEffect, useId, useRef, useState } from "react";

import { PREVIEW_COLUMNS, PREVIEW_ROWS } from "./barSpreadsheetLimits";

export default function BarSpreadsheetPreview({ blob, selectedSheet, onSheetChange }) {
  const workerRef = useRef(null);
  const tabRefs = useRef([]);
  const tabId = useId();
  const [sheets, setSheets] = useState(null);
  const [page, setPage] = useState(null);
  const [error, setError] = useState("");
  const [position, setPosition] = useState({ sheet: null, row: 0, column: 0 });
  const sheet = sheets?.includes(selectedSheet) ? selectedSheet : sheets?.[0];
  const row = position.sheet === sheet ? position.row : 0;
  const column = position.sheet === sheet ? position.column : 0;

  useEffect(() => {
    let active = true;
    let worker;
    try {
      worker = new Worker(new URL("./barSpreadsheet.worker.js", import.meta.url), { type: "module" });
    } catch {
      queueMicrotask(() => { if (active) setError("Pratinjau Excel tidak tersedia. Silakan unduh untuk membukanya."); });
      return () => { active = false; };
    }
    workerRef.current = worker;
    worker.onmessage = ({ data }) => {
      if (!active) return;
      if (data.type === "ready") setSheets(data.sheets);
      if (data.type === "page") setPage(data.data);
      if (data.type === "error") setError(data.message);
    };
    worker.onerror = () => { if (active) setError("File Excel gagal ditampilkan. Silakan unduh untuk membukanya."); };
    blob.arrayBuffer().then((buffer) => {
      if (active) worker.postMessage({ type: "open", buffer }, [buffer]);
    }).catch(() => { if (active) setError("File Excel gagal dibaca. Silakan unduh untuk membukanya."); });
    return () => { active = false; workerRef.current = null; worker.terminate(); };
  }, [blob]);

  useEffect(() => {
    if (sheet && workerRef.current) workerRef.current.postMessage({ type: "page", sheet, rowOffset: row, columnOffset: column });
  }, [sheet, row, column]);

  if (error) return <div className="alert alert-warning m-3" role="alert">{error}</div>;
  if (!sheets) return <div className="bar-attachment-preview__message" role="status">Membuka file Excel...</div>;
  if (!sheets.length) return <div className="bar-attachment-preview__message">File Excel tidak memiliki sheet.</div>;
  const current = page?.sheet === sheet ? page : null;

  return (
    <div className="bar-spreadsheet">
      <div className="bar-spreadsheet__tabs" role="tablist" aria-label="Sheet Excel">
        {sheets.map((name, index) => <button key={name} type="button" role="tab" aria-selected={sheet === name}
          id={`${tabId}-tab-${index}`} aria-controls={`${tabId}-panel`} tabIndex={sheet === name ? 0 : -1}
          ref={(element) => { tabRefs.current[index] = element; }}
          onKeyDown={(event) => {
            let next;
            if (event.key === "ArrowRight") next = (index + 1) % sheets.length;
            if (event.key === "ArrowLeft") next = (index - 1 + sheets.length) % sheets.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = sheets.length - 1;
            if (next !== undefined) { event.preventDefault(); onSheetChange(sheets[next]); tabRefs.current[next]?.focus(); }
          }}
          className={sheet === name ? "is-active" : ""} onClick={() => onSheetChange(name)}>{name}</button>)}
      </div>
      <div className="bar-spreadsheet__sheet" role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-tab-${sheets.indexOf(sheet)}`}>
      {!current ? <div className="bar-attachment-preview__message" role="status">Memuat sheet...</div> : !current.totalRows ? (
        <div className="bar-attachment-preview__message">Sheet ini kosong.</div>
      ) : <>
        <div className="bar-spreadsheet__scroll" tabIndex={0} aria-label={`Isi sheet ${sheet}`}>
          <table className="bar-spreadsheet__table">
            <thead><tr><th aria-label="Nomor baris" />{current.columns.map((name) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
            <tbody>{current.rows.map((entry) => <tr key={entry.number}>
              <th scope="row">{entry.number}</th>{entry.cells.map((cell, index) => <td key={current.columns[index]}>{cell}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
        <div className="bar-spreadsheet__pagination">
          <div><span>Baris {current.rowOffset + 1}–{current.rowOffset + current.rows.length} dari {current.totalRows}</span>
            <button type="button" disabled={!current.rowOffset} onClick={() => setPosition({ sheet, row: Math.max(0, current.rowOffset - PREVIEW_ROWS), column: current.columnOffset })}>Sebelumnya</button>
            <button type="button" disabled={current.rowOffset + current.rows.length >= current.totalRows} onClick={() => setPosition({ sheet, row: current.rowOffset + PREVIEW_ROWS, column: current.columnOffset })}>Berikutnya</button>
          </div>
          <div><span>Kolom {current.columnOffset + 1}–{current.columnOffset + current.columns.length} dari {current.totalColumns}</span>
            <button type="button" disabled={!current.columnOffset} onClick={() => setPosition({ sheet, row: current.rowOffset, column: Math.max(0, current.columnOffset - PREVIEW_COLUMNS) })}>Sebelumnya</button>
            <button type="button" disabled={current.columnOffset + current.columns.length >= current.totalColumns} onClick={() => setPosition({ sheet, row: current.rowOffset, column: current.columnOffset + PREVIEW_COLUMNS })}>Berikutnya</button>
          </div>
        </div>
      </>}
      </div>
    </div>
  );
}
