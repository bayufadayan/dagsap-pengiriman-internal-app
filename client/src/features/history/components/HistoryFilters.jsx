import "./HistoryFilters.css";

export default function HistoryFilters({ history, searchLabel }) {
  const { search, query, updateQuery } = history;
  function handleDateChange(event) {
    updateQuery({ [event.currentTarget.name]: event.currentTarget.value }, true, true);
  }
  return (
    <form className="history-filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <label className="history-filters__search">
        <span>{searchLabel}</span>
        <input
          className="form-control"
          type="search"
          maxLength={120}
          value={search.get("q") ?? ""}
          placeholder={searchLabel}
          onChange={(event) => updateQuery({ q: event.target.value }, true, true)}
        />
      </label>
      <label>
        <span>Tanggal selesai dari</span>
        <input
          className="form-control"
          type="date"
          name="date_from"
          value={query.date_from ?? ""}
          max={query.date_to}
          onInput={handleDateChange}
          onChange={handleDateChange}
        />
      </label>
      <label>
        <span>Sampai tanggal</span>
        <input
          className="form-control"
          type="date"
          name="date_to"
          value={query.date_to ?? ""}
          min={query.date_from}
          onInput={handleDateChange}
          onChange={handleDateChange}
        />
      </label>
      <button
        type="button"
        className="history-button"
        disabled={!query.q && !query.date_from && !query.date_to}
        onClick={() => updateQuery({ q: "", date_from: "", date_to: "" }, true)}
      >
        Reset filter
      </button>
    </form>
  );
}
