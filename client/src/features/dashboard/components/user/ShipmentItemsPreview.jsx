import { FileText, Package } from "lucide-react";

const variantClasses = {
  incoming: {
    root: "incoming-shipment-card__media",
    image: "incoming-shipment-card__thumbnail",
    icon: "incoming-shipment-card__category-icon",
  },
  myShipment: {
    root: "my-shipment-card__media",
    image: "my-shipment-card__thumbnail",
    icon: "my-shipment-card__icon",
  },
  tracking: {
    root: "tracking-shipment-panel__shipment-media",
    image: "tracking-shipment-panel__shipment-thumbnail",
    icon: "tracking-shipment-panel__shipment-icon",
  },
};

function getItemImage(item) {
  return item?.image_url ?? item?.img_item_url ?? null;
}

export default function ShipmentItemsPreview({
  items = [],
  category,
  variant,
  className = "",
  onClick,
}) {
  const classes = variantClasses[variant];
  const firstItemImage = getItemImage(items[0]);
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
