export default async function handleDownload(url, fileName) {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Gagal mengunduh file.");
    }

    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = fileName;
    document.body.appendChild(anchor);

    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    console.error("Download error:", error);
  }
}
