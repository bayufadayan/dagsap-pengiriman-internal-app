export function insertUpdateVideo(state, api) {
  const url = (state.selectedText || "URL_VIDEO")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;");
  const prefix = state.selection.start > 0 ? "\n\n" : "";
  const markup = `${prefix}<video src="${url}" autoplay muted loop playsinline></video>\n\n`;
  api.replaceSelection(markup);
  const start = state.selection.start + prefix.length + '<video src="'.length;
  api.setSelectionRange({ start, end: start + url.length });
}
