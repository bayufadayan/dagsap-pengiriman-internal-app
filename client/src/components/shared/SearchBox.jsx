import { Search, ArrowRight } from "lucide-react";
import LoadingSpinner from "../ui/LoadingSpinner";

export default function SearchBox({ value, onChange, onSubmit, isLoading }) {
    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
            className="d-flex align-items-center gap-2"
            style={{
                border: "1px solid var(--airmail-pale)",
                borderRadius: 6,
                minHeight: 44,
                padding: "0 0.75rem",
                backgroundColor: "#fff",
            }}
        >
            <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />

            <input
                type="text"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Cari kode, penerima, lokasi..."
                className="border-0 body-font flex-grow-1"
                style={{
                    color: "var(--airmail-ink)",
                    fontSize: "0.86rem",
                    minWidth: 0,
                    outline: "none",
                    boxShadow: "none",
                }}
            />

            {isLoading ? (
                <LoadingSpinner height={16} width={16} color="var(--airmail-ink)" />
            ) : (
                <button
                    type="submit"
                    className="btn p-0 d-flex align-items-center justify-content-center"
                    style={{ color: "var(--airmail-mid)" }}
                >
                    <ArrowRight size={17} />
                </button>
            )}
        </form>
    );
}