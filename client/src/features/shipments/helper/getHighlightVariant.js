export default function getHighlightVariant(variant) {
  if (variant === "complete") return "complete";
  if (variant === "cancelled") return "cancelled";

  if (variant === "transit" || variant === "arrived") {
    return "in-progress";
  }

  return "pending";
}
