import "./ShipmentCategoryCard.css";

import { Check } from "lucide-react";

export default function ShipmentCategoryCard({
  icon: Icon,
  label,
  description,
  value,
  selected,
  onChange,
}) {
  return (
    <label
      className={`create-shipment-modal__category${
        selected ? " create-shipment-modal__category--selected" : ""
      }`}
    >
      <input
        type="radio"
        name="create-shipment-category"
        value={value}
        checked={selected}
        onChange={() => onChange(value)}
      />

      <span className="create-shipment-modal__category-icon">
        <Icon size={20} aria-hidden="true" />
      </span>

      <span className="create-shipment-modal__category-copy">
        <strong>{label}</strong>

        <small>{description}</small>
      </span>

      <span className="create-shipment-modal__category-check" aria-hidden="true">
        {selected && <Check size={13} />}
      </span>
    </label>
  );
}
