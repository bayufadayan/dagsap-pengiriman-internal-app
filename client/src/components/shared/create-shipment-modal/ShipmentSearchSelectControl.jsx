import "./ShipmentSearchSelectControl.css";

import { Search } from "lucide-react";
import { components } from "react-select";

export default function ShipmentSearchSelectControl({ children, ...props }) {
  return (
    <components.Control {...props}>
      <Search className="create-shipment-modal__search-select-icon" size={17} aria-hidden="true" />
      {children}
    </components.Control>
  );
}
