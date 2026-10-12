import { FileText, Package } from "lucide-react";

import { variantClasses } from "@/lib/constants/mappingLabels";

export default function ShipmentItemsPreview({
  items = [],
  category,
  variant,
  className = "",
  onClick,
}) {
  const classes = variantClasses[variant];
  const firstItemImage = items[0]?.image_url ?? null;
  const hasMultipleItems = items.length > 1;
  const CategoryIcon = category === "document" ? FileText : Package;
  const iconSize = firstItemImage
    ? 15
    : {
        incoming: 26,
        myShipment: 28,
        tracking: 27,
      }[variant];

  function handleClick(event) {
    event.stopPropagation();
    onClick?.();
  }

  if (!classes) {
    return null;
  }

  return (
    <button
      type="button"
      className={`${classes.root} ${firstItemImage ? `${classes.root}--with-image` : ""} ${
        hasMultipleItems ? `${classes.root}--stacked` : ""
      } ${className}`.trim()}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={handleClick}
      aria-label={`Lihat ${items.length} item pengiriman`}
      aria-haspopup="dialog"
    >
      {firstItemImage && <img className={classes.image} src={firstItemImage} alt="" />}

      <span className={classes.icon} aria-hidden="true">
        <CategoryIcon size={iconSize} />
      </span>
    </button>
  );
}
