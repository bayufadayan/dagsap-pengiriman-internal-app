export default function truncateWords(text, limit = 5, from = "start") {
  if (!text) return "";

  const words = String(text).trim().split(/\s+/);

  if (words.length <= limit) {
    return text;
  }

  if (from === "end") {
    return `...${words.slice(-limit).join(" ")}`;
  }

  return `${words.slice(0, limit).join(" ")}...`;
}
