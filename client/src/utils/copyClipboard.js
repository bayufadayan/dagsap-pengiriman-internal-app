export default async function copyToClipboard(text) {
  if (!text) {
    return false;
  }

  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement("textarea");

  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";

  document.body.appendChild(textarea);

  textarea.select();
  textarea.setSelectionRange(0, text.length);

  const copied = document.execCommand("copy");

  textarea.remove();

  if (!copied) {
    throw new Error("Gagal menyalin ke clipboard");
  }

  return true;
}
