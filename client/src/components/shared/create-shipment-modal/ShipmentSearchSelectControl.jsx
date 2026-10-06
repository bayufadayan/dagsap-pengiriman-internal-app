import "./ShipmentSearchSelectControl.css";

import { Search } from "lucide-react";
import { components } from "react-select";

export default function ShipmentSearchSelectControl({ children, ...props }) {
  function keepMenuOpen(event) {
    const input = event.currentTarget.querySelector('input[role="combobox"]');

    if (props.isDisabled || !props.selectProps.menuIsOpen || event.target === input) {
      return false;
    }

    event.preventDefault();
    input?.focus();

    return true;
  }

  const innerProps = {
    ...props.innerProps,
    onMouseDown(event) {
      if (keepMenuOpen(event)) {
        return;
      }

      props.innerProps?.onMouseDown?.(event);
    },
    onTouchEnd(event) {
      if (keepMenuOpen(event)) {
        return;
      }

      props.innerProps?.onTouchEnd?.(event);
    },
  };

  return (
    <components.Control {...props} innerProps={innerProps}>
      <Search className="create-shipment-modal__search-select-icon" size={17} aria-hidden="true" />
      {children}
    </components.Control>
  );
}
