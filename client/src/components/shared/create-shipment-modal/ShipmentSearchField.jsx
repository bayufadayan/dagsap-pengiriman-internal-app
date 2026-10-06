import "./ShipmentSearchField.css";

import { Search } from "lucide-react";

export default function ShipmentSearchField({ value, onChange, placeholder, prefix }) {
  return (
    <div className="create-shipment-modal__search">
      {prefix && <span className="create-shipment-modal__search-prefix">{prefix}</span>}

      <Search size={16} aria-hidden="true" />

      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
