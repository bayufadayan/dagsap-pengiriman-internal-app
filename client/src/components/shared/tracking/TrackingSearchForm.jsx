import "./TrackingSearchForm.css";

import { Search } from "lucide-react";
import { useState } from "react";

export default function TrackingSearchForm({ initialCode = "", onSearch, isLoading = false }) {
  const [code, setCode] = useState(initialCode);

  function handleSubmit(event) {
    event.preventDefault();

    const cleanCode = code.trim().toUpperCase();

    if (cleanCode) {
      onSearch(cleanCode);
    }
  }

  return (
    <form className="tracking-search" onSubmit={handleSubmit}>
      <div className="tracking-search__control">
        <Search className="tracking-search__icon" size={18} aria-hidden="true" />

        <input
          name="trackingCode"
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="Masukkan kode pengiriman"
          aria-label="Kode pengiriman"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={80}
          pattern=".*\S.*"
          title="Masukkan kode pengiriman, bukan hanya spasi."
          disabled={isLoading}
          required
        />

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Mencari..." : "Cari"}
        </button>
      </div>
    </form>
  );
}
