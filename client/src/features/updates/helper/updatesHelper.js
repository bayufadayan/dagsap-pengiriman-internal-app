export const CONTENT_SECTIONS = [
  { key: "general", label: "Umum" },
  { key: "user", label: "User" },
  { key: "pic", label: "PIC" },
  { key: "driver", label: "Driver" },
  { key: "courier", label: "Courier" },
  { key: "super_admin", label: "Super Admin" },
];

export const UPDATE_STATES = {
  draft: "Draft",
  scheduled: "Terjadwal",
  published: "Tayang",
  withdrawn: "Ditarik",
};

export function getContentSections(content = {}) {
  return CONTENT_SECTIONS.filter(({ key }) => content[key]);
}

export function formatUpdateTime(value) {
  if (!value || !Number.isFinite(new Date(value).getTime())) return "Belum ditentukan";
  return `${new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
    hourCycle: "h23",
  }).format(new Date(value))} WIB`;
}

export function toWibInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

export function fromWibInput(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const iso = `${value}:00+07:00`;
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) && toWibInput(iso) === value ? iso : null;
}

export function getEffectiveState(update, now = Date.now()) {
  if (
    update.status === "published" &&
    update.publication_state === "scheduled" &&
    new Date(update.publish_at).getTime() <= now
  )
    return "published";
  return update.publication_state;
}

export function readUpdatesQuery(search, admin = false) {
  const page = Number(search.get("page"));
  const query = {
    page: Number.isInteger(page) && page >= 1 && page <= 1000000 ? page : 1,
    limit: 10,
    q: (search.get("q") ?? "").slice(0, 120).trim(),
  };
  if (admin && Object.hasOwn(UPDATE_STATES, search.get("status")))
    query.status = search.get("status");
  if (admin && /^\d{4}\.(0[1-9]|1[0-2])$/.test(search.get("base_version")))
    query.base_version = search.get("base_version");
  return query;
}

export function makeEditorContent(content = {}) {
  return Object.fromEntries(
    CONTENT_SECTIONS.map(({ key }) => [
      key,
      { summary: content[key]?.summary ?? "", markdown: content[key]?.markdown ?? "" },
    ]),
  );
}

export function buildUpdateContent(targets, sections) {
  if (
    !targets.length ||
    new Set(targets).size !== targets.length ||
    targets.some(
      (role) => !["all", ...CONTENT_SECTIONS.slice(1).map(({ key }) => key)].includes(role),
    )
  )
    throw new Error("Pilih minimal satu target role yang valid.");
  if (targets.includes("all") && targets.length !== 1)
    throw new Error("Semua Role tidak dapat dicampur dengan role lain.");
  const content = { target_roles: [...targets] };
  for (const { key, label } of CONTENT_SECTIONS) {
    const block = sections[key];
    if (!block || (!block.summary.trim() && !block.markdown.trim())) continue;
    if (!block.summary.trim() || !block.markdown.trim())
      throw new Error(`Lengkapi ringkasan dan Markdown ${label}, atau kosongkan keduanya.`);
    if (block.summary.trim().length > 500 || block.markdown.length > 20000)
      throw new Error(`Konten ${label} melebihi batas karakter.`);
    content[key] = { summary: block.summary.trim(), markdown: block.markdown };
  }
  const roles = targets.includes("all") ? CONTENT_SECTIONS.slice(1).map(({ key }) => key) : targets;
  for (const role of roles) {
    if (!content.general && !content[role])
      throw new Error(
        `Isi konten Umum atau konten ${CONTENT_SECTIONS.find(({ key }) => key === role).label}.`,
      );
  }
  return content;
}

export function validateUpdatePayload(payload) {
  if (!payload.title.trim() || payload.title.trim().length > 200)
    throw new Error("Judul wajib diisi, maksimal 200 karakter.");
  if (payload.base_version !== undefined && !/^\d{4}\.(0[1-9]|1[0-2])$/.test(payload.base_version))
    throw new Error("Versi utama harus berformat YYYY.MM dengan bulan 01 sampai 12.");
  if (new TextEncoder().encode(JSON.stringify(payload)).byteLength > 100 * 1024)
    throw new Error("Ukuran konten melebihi batas request 100 KB. Ringkas konten pembaruan.");
}

export function getUpdateError(error) {
  if (error.response?.status === 404)
    return "Pembaruan tidak tersedia atau Anda tidak memiliki akses.";
  const message =
    error.response?.data?.message ?? "Pembaruan gagal dimuat. Periksa koneksi lalu coba lagi.";
  const details =
    error.response?.status === 400 && Array.isArray(error.response?.data?.data)
      ? error.response.data.data.map((issue) => `${issue.field}: ${issue.message}`).join(" ")
      : "";
  return details ? `${message}. ${details}` : message;
}
