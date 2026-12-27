const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PAGE_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 50 * 1024 * 1024;
const MAX_PAGES = 100;

export function getBaAttachmentFileError(file) {
  return [...IMAGE_TYPES, "application/pdf"].includes(file.type)
    ? ""
    : "Lampiran harus berupa gambar JPG, PNG, WEBP, atau PDF.";
}

export function getBaAttachmentLimitError(pages) {
  if (pages.length > MAX_PAGES) return "Maksimal 100 halaman lampiran.";
  if (pages.some((page) => page.size > MAX_PAGE_BYTES)) return "Ukuran setiap gambar maksimal 5 MB.";
  if (pages.reduce((total, page) => total + page.size, 0) > MAX_TOTAL_BYTES) {
    return "Total lampiran maksimal 50 MB.";
  }
  return "";
}

export function createBaRecordRequestBody(payload, pages = []) {
  if (!pages.length) return payload;
  const body = new FormData();
  body.append("record", JSON.stringify(payload));
  pages.forEach((page) => body.append("attachments", page, page.name));
  return body;
}

export async function prepareBaAttachment(file, existingPages = []) {
  const error = getBaAttachmentFileError(file);
  if (error) throw new Error(error);
  const [{ default: compress }, { default: compressionUrl }] = await Promise.all([
    import("browser-image-compression"),
    import("browser-image-compression/dist/browser-image-compression.js?url"),
  ]);
  const pages = [];
  async function addPage(image) {
    const compressed = await compress(image, {
      maxSizeMB: 5,
      maxWidthOrHeight: 3508,
      initialQuality: 0.92,
      useWebWorker: true,
      libURL: compressionUrl,
    });
    const page = new File([compressed], image.name, { type: compressed.type });
    pages.push(page);
    const limitError = getBaAttachmentLimitError([...existingPages, ...pages]);
    if (limitError) throw new Error(limitError);
  }

  if (file.type !== "application/pdf") {
    await addPage(file);
    return pages;
  }

  const [pdfjs, { default: workerUrl }] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const pdf = await task.promise;
    if (existingPages.length + pdf.numPages > MAX_PAGES) throw new Error("Maksimal 100 halaman lampiran.");
    for (let index = 1; index <= pdf.numPages; index += 1) {
      const page = await pdf.getPage(index);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(300 / 72, 3508 / Math.max(base.width, base.height));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      try {
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas tidak tersedia.");
        await page.render({ canvasContext: context, canvas, viewport, background: "#fff" }).promise;
        const blob = await new Promise((resolve, reject) =>
          canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Gambar PDF gagal dibuat.")), "image/jpeg", 0.92),
        );
        const name = file.name.replace(/\.pdf$/i, "");
        await addPage(new File([blob], `${name}-halaman-${String(index).padStart(3, "0")}.jpg`, { type: "image/jpeg" }));
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();
      }
    }
    return pages;
  } catch (error) {
    if (error.name === "PasswordException") throw new Error("PDF terkunci. Gunakan PDF tanpa kata sandi.");
    if (error.name === "InvalidPDFException") throw new Error("PDF rusak atau tidak dapat dibaca.");
    throw error;
  } finally {
    await task.destroy();
  }
}
