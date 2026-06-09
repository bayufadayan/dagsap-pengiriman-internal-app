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
  const inputRef = useRef(null);

  const [query, setQuery] = useState(valueLabel || "");
  const [options, setOptions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(valueLabel || "");
  }, [valueLabel]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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
    const timer = setTimeout(() => fetchOptions(trimmedQuery), 350);
    return () => clearTimeout(timer);
  }, [disabled, fetchOptions, minQueryLength, query, valueLabel]);

  function handleClear() {
    setQuery("");
    setOptions([]);
    setIsOpen(false);
    onClear?.();
    inputRef.current?.focus();
  }

  function handleSelect(option) {
    setQuery(option.label);
    setOptions([]);
    setIsOpen(false);
    onSelect(option);
  }

  const hasValue = Boolean(query || valueLabel);

  return (
    <div className="position-relative" ref={wrapperRef}>
      {label && <label className="form-label fw-semibold small text-secondary mb-1">{label}</label>}

      {/* Input wrapper */}
      <div
        className="d-flex align-items-center bg-white border rounded-3 overflow-hidden"
        style={{
          minHeight: "3rem",
          transition: "box-shadow 0.15s ease, border-color 0.15s ease",
          boxShadow: isFocused ? "0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.15)" : "none",
          borderColor: isFocused ? "var(--bs-primary)" : disabled ? "#e9ecef" : "#dee2e6",
          background: disabled ? "#f8f9fa" : "white",
          opacity: disabled ? 0.7 : 1,
        }}
      >
        {/* Icon search kiri */}
        <span
          className="ps-3 pe-2 d-flex align-items-center flex-shrink-0"
          style={{ color: isFocused ? "var(--bs-primary)" : "#adb5bd", transition: "color 0.15s" }}
        >
          {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
        </span>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          className="border-0 flex-grow-1 bg-transparent py-2 small"
          style={{
            outline: "none",
            minWidth: 0,
            color: disabled ? "#6c757d" : "inherit",
            fontSize: "0.875rem",
          }}
          value={query}
          placeholder={disabled ? "Pilih lokasi dulu" : placeholder}
          disabled={disabled}
          onFocus={() => {
            setIsFocused(true);
            if (options.length > 0) setIsOpen(true);
          }}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => setQuery(e.target.value)}
        />

        {/* Tombol clear */}
        {hasValue && !disabled && (
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center justify-content-center border-0 me-1 p-1 rounded-2 text-secondary"
            style={{
              flexShrink: 0,
              width: 26,
              height: 26,
              transition: "background 0.12s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#f1f3f5")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            onClick={handleClear}
            aria-label="Bersihkan pilihan"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Helper text */}
      {helperText && !isLoading && <div className="small text-secondary mt-1">{helperText}</div>}

      {/* Dropdown */}
      {isOpen && !disabled && (
        <div
          className="position-absolute start-0 end-0 bg-white border rounded-3 shadow mt-1 overflow-hidden"
          style={{ zIndex: 20, maxHeight: 260, overflowY: "auto" }}
        >
          {options.length > 0 ? (
            options.map((option) => (
              <button
                key={option.value}
                type="button"
                className="w-100 text-start px-3 py-2 border-0 border-bottom bg-white d-block"
                style={{
                  transition: "background 0.1s",
                  fontSize: "0.875rem",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#f0f4ff")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
                onClick={() => handleSelect(option)}
              >
                <div className="fw-semibold text-dark">{option.label}</div>
                {option.description && (
                  <div className="text-secondary mt-0" style={{ fontSize: "0.78rem" }}>
                    {option.description}
                  </div>
                )}
              </button>
            ))
          ) : (
            <div className="px-3 py-3 text-secondary small d-flex align-items-center gap-2">
              <Search size={14} className="text-muted" />
              {emptyText}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
