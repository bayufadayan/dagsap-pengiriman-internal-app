export default function getInitials(name = "", maxLength = 2) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0 || maxLength <= 0) {
    return "";
  }

  const initials = words
    .slice(0, maxLength)
    .map((word) => word.charAt(0))
    .join("");

  const remaining = maxLength - initials.length;
  const extra = remaining > 0 ? words.at(-1).slice(1, remaining + 1) : "";

  return (initials + extra).toUpperCase();
}
