import { Search, SlidersHorizontal } from "lucide-react";

export default function SearchBar({
  placeholder = "Cari pengiriman",
  value,
  onChange,
  onSearch,
  onFilter,
  showFilter = true,
  className = "",
}) {
  function handleKeyDown(e) {
    if (e.key === "Enter") {
      onSearch?.();
    }
  }

  return (
    <div className={`d-flex align-items-center gap-2 w-100 ${className}`}>
      <div
        className="d-flex align-items-center flex-grow-1 bg-white border rounded-4 px-3 shadow-sm"
        style={{
          minHeight: 52,
          minWidth: 0,
        }}
      >
        <Search size={20} className="text-secondary flex-shrink-0 me-2" />

        <input
          type="search"
          className="form-control border-0 shadow-none bg-transparent px-0"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onKeyDown={handleKeyDown}
          style={{
            minWidth: 0,
            fontSize: 14,
          }}
        />
      </div>

      {showFilter && (
        <button
          type="button"
          className="btn btn-light border rounded-4 d-inline-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
          style={{
            width: 52,
            height: 52,
            backgroundColor: "#fff",
          }}
          onClick={onFilter}
          aria-label="Filter"
        >
          <SlidersHorizontal size={21} strokeWidth={2.25} />
        </button>
      )}
    </div>
  );
}
