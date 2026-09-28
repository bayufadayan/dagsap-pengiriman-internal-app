import "./TrackingSearchForm.css";

import { Search } from "lucide-react";
import { useId, useState } from "react";

export default function TrackingSearchForm({ initialCode = "", onSearch }) {
  const inputId = useId();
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
      <label htmlFor={inputId}>Cari pengiriman</label>
      <p id={`${inputId}-hint`}>Gunakan kode pengiriman untuk mencari kiriman.</p>
      <div className="tracking-search__control">
        <Search className="tracking-search__icon" size={18} aria-hidden="true" />
        <input
          id={inputId}
          name="trackingCode"
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="Masukkan kode pengiriman"
          aria-describedby={`${inputId}-hint`}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={80}
          pattern=".*\S.*"
          title="Masukkan kode pengiriman, bukan hanya spasi."
          required
        />
        <button type="submit">Cari</button>
      </div>
    </form>
  );
}
