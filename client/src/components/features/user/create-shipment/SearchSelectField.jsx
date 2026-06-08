import { Loader2, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export default function SearchSelectField({
  label,
  placeholder,
  valueLabel,
  loadOptions,
  onSelect,
  onClear,
  minQueryLength = 2,
  disabled = false,
  helperText = "",
  emptyText = "Data tidak ditemukan.",
}) {
  const wrapperRef = useRef(null);

  const [query, setQuery] = useState(valueLabel || "");
  const [options, setOptions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(valueLabel || "");
  }, [valueLabel]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchOptions = useCallback(
    async (keyword) => {
      if (disabled) return;

      const trimmedQuery = keyword.trim();

      if (trimmedQuery.length < minQueryLength) {
        setOptions([]);
        setIsOpen(false);
        return;
      }

      try {
        setIsLoading(true);
        const result = await loadOptions(trimmedQuery);
        setOptions(result || []);
        setIsOpen(true);
      } catch {
        setOptions([]);
        setIsOpen(true);
      } finally {
        setIsLoading(false);
      }
    },
    [disabled, loadOptions, minQueryLength],
  );

  useEffect(() => {
    if (disabled) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOptions([]);
      setIsOpen(false);
      return undefined;
    }

    const trimmedQuery = query.trim();

    if (trimmedQuery.length < minQueryLength || (valueLabel && trimmedQuery === valueLabel)) {
      setOptions([]);
      return undefined;
    }

    const timer = setTimeout(() => {
      fetchOptions(trimmedQuery);
    }, 350);

    return () => {
      clearTimeout(timer);
    };
  }, [disabled, fetchOptions, minQueryLength, query, valueLabel]);

  function handleClear() {
    setQuery("");
    setOptions([]);
    setIsOpen(false);
    onClear?.();
  }

  function handleSelect(option) {
    setQuery(option.label);
    setOptions([]);
    setIsOpen(false);
    onSelect(option);
  }

  return (
    <div className="position-relative" ref={wrapperRef}>
      <label className="form-label fw-semibold small text-secondary">{label}</label>

      <div className="input-group input-group-lg">
        <span className="input-group-text bg-light text-secondary">
          <Search size={18} />
        </span>

        <input
          type="text"
          className="form-control"
          value={query}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => {
            if (options.length > 0) {
              setIsOpen(true);
            }
          }}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />

        {(query || valueLabel) && !disabled && (
          <button
            type="button"
            className="btn btn-light border"
            onClick={handleClear}
            aria-label="Bersihkan pilihan"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {helperText && <div className="small text-secondary mt-1">{helperText}</div>}

      {isLoading && (
        <div className="small text-secondary mt-1 d-flex align-items-center gap-1">
          <Loader2 size={14} className="animate-spin" />
          Mencari data...
        </div>
      )}

      {isOpen && !disabled && (
        <div
          className="position-absolute start-0 end-0 bg-white border rounded-3 shadow-sm mt-1 overflow-hidden"
          style={{ zIndex: 20, maxHeight: 260, overflowY: "auto" }}
        >
          {options.length > 0 ? (
            options.map((option) => (
              <button
                key={option.value}
                type="button"
                className="btn w-100 text-start rounded-0 px-3 py-2 border-bottom"
                onClick={() => handleSelect(option)}
              >
                <div className="fw-semibold small">{option.label}</div>
                {option.description && (
                  <div className="small text-secondary">{option.description}</div>
                )}
              </button>
            ))
          ) : (
            <div className="small text-secondary px-3 py-3">{emptyText}</div>
          )}
        </div>
      )}
    </div>
  );
}
