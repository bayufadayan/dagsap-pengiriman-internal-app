import { useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/utils/apiErrorMessage";
import FieldLabel from "@/components/ui/FieldLabel";
import { Search, Loader2 } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";

export default function SearchSelect({
    label,
    placeholder,
    selectedOption,
    onChange,
    searchFn,
    getSubtitle = () => "Tidak ada detail",
    disabled = false,
    disabledOptionId = null,
    disabledLabel = "Tidak tersedia",
}) {
    const wrapperRef = useRef(null);
    const [keyword, setKeyword] = useState("");
    const [options, setOptions] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const debouncedKeyword = useDebounce(keyword, 350);

    useEffect(() => {
        function handleClickOutside(event) {
            if (!wrapperRef.current?.contains(event.target)) {
                setIsOpen(false);
                setKeyword("");
                setErrorMessage("");
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!isOpen) return undefined;

        const trimmedKeyword = debouncedKeyword.trim();
        if (!trimmedKeyword) return undefined;

        let isCancelled = false;

        (async () => {
            try {
                setIsFetching(true);
                setErrorMessage("");
                const result = await searchFn(trimmedKeyword);

                if (!isCancelled) {
                    setOptions(Array.isArray(result) ? result : []);
                }
            } catch (error) {
                if (!isCancelled) {
                    setOptions([]);
                    setErrorMessage(getApiErrorMessage(error, "Gagal mencari data."));
                }
            } finally {
                if (!isCancelled) setIsFetching(false);
            }
        })();

        return () => {
            isCancelled = true;
        };
    }, [isOpen, debouncedKeyword, searchFn]);

    return (
        <div ref={wrapperRef} className="position-relative">
            <FieldLabel>{label}</FieldLabel>

            <div
                className="d-flex align-items-center gap-2"
                style={{
                    border: "1px solid var(--airmail-pale)",
                    borderRadius: 6,
                    minHeight: 44,
                    padding: "0 0.75rem",
                    backgroundColor: disabled ? "rgba(234, 241, 251, 0.45)" : "#fff",
                }}
            >
                <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
                <input
                    type="text"
                    value={isOpen ? keyword : selectedOption?.name || ""}
                    disabled={disabled}
                    onFocus={() => {
                        if (!disabled) setIsOpen(true);
                    }}
                    onChange={(event) => {
                        const value = event.target.value;
                        setKeyword(value);
                        setIsOpen(true);

                        if (!value.trim()) {
                            setOptions([]);
                            setIsFetching(false);
                            setErrorMessage("");
                        }
                    }}
                    placeholder={placeholder}
                    className="border-0 outline-0 body-font flex-grow-1"
                    style={{
                        color: "var(--airmail-ink)",
                        fontSize: "0.86rem",
                        minWidth: 0,
                        boxShadow: "none",
                        backgroundColor: "transparent",
                        outline: "none"
                    }}
                />
                {isFetching && <Loader2 size={15} className="spin" style={{ opacity: 0.55 }} />}
            </div>

            {isOpen && !disabled && (
                <div
                    className="position-absolute w-100 bg-white"
                    style={{
                        top: "calc(100% + 6px)",
                        left: 0,
                        zIndex: 20,
                        border: "1px solid var(--airmail-pale)",
                        borderRadius: 8,
                        overflow: "hidden",
                        boxShadow: "0 10px 30px rgba(26,43,76,0.08)",
                        maxHeight: 260,
                        overflowY: "auto",
                    }}
                >
                    {options.map((item) => {
                        const isItemDisabled = disabledOptionId != null && item.id === disabledOptionId;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                disabled={isItemDisabled}
                                onClick={() => {
                                    if (isItemDisabled) return;
                                    onChange(item);
                                    setKeyword("");
                                    setIsOpen(false);
                                    setErrorMessage("");
                                }}
                                className="w-100 border-0 bg-white text-start"
                                style={{
                                    padding: "0.75rem 0.9rem",
                                    color: "var(--airmail-ink)",
                                    borderBottom: "1px solid var(--airmail-pale)",
                                    opacity: isItemDisabled ? 0.5 : 1,
                                    cursor: isItemDisabled ? "not-allowed" : "pointer",
                                }}
                            >
                                <div className="d-flex align-items-center justify-content-between gap-2">
                                    <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
                                        {item.name || "-"}
                                    </div>

                                    {isItemDisabled && (
                                        <span
                                            className="body-font fw-semibold"
                                            style={{
                                                fontSize: "0.68rem",
                                                color: "var(--airmail-mid)",
                                                backgroundColor: "var(--airmail-pale)",
                                                padding: "2px 8px",
                                                borderRadius: 999,
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {disabledLabel}
                                        </span>
                                    )}
                                </div>

                                <div className="body-font" style={{ fontSize: "0.76rem", opacity: 0.58 }}>
                                    {getSubtitle(item)}
                                </div>
                            </button>
                        );
                    })}

                    {!isFetching && keyword.trim() && options.length === 0 && !errorMessage && (
                        <div className="body-font" style={{ padding: "0.8rem 0.9rem", color: "var(--airmail-ink)", opacity: 0.6 }}>
                            Data tidak ditemukan.
                        </div>
                    )}

                    {!isFetching && errorMessage && (
                        <div className="body-font" style={{ padding: "0.8rem 0.9rem", color: "#c8482a", fontSize: "0.82rem" }}>
                            {errorMessage}
                        </div>
                    )}

                    {!keyword.trim() && (
                        <div className="body-font" style={{ padding: "0.8rem 0.9rem", color: "var(--airmail-ink)", opacity: 0.5 }}>
                            Ketik untuk mencari.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
