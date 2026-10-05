import "./SearchShipmentForm.css";

import { Search } from "lucide-react";
import { useState } from "react";

import MyButton from "@/components/ui/MyButton";
import MySearchField from "@/components/ui/MySearchField";

export default function SearchShipmentForm({
  initialQuery = "",
  placeholder = "Cari kode shipment, pengirim, atau penerima",
  onSearch,
  isLoading = false,
  inputRef,
}) {
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(event) {
    event.preventDefault();

    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return;
    }

    onSearch(cleanQuery);
  }

  return (
    <form className="search-shipment-form" onSubmit={handleSubmit} role="search">
      <MySearchField
        ref={inputRef}
        label="Cari kiriman"
        showLabel={false}
        placeholder={placeholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        disabled={isLoading}
      />

      <MyButton
        className="search-shipment-form__submit"
        type="submit"
        disabled={isLoading || !query.trim()}
      >
        <Search size={18} aria-hidden="true" />
        <span>{isLoading ? "Mencari..." : "Cari"}</span>
      </MyButton>
    </form>
  );
}
