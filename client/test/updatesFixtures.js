import api from "../src/lib/api/client";

export function installUpdatesFixtures(user, options) {
  const block = {
    summary: "Data fixture untuk menguji riwayat pembaruan dan alur pengumuman SPID.",
    markdown:
      "## Catatan pengujian\n\nIni **data fixture**, bukan pengumuman asli.\n\n- Daftar pertama\n- Daftar kedua\n\n> Informasi operasional.\n\n| Fitur | Status |\n| --- | --- |\n| Riwayat | Tersedia |\n\n```js\nconst label = 'kode-panjang-yang-tetap-bisa-digulir-di-layar-sempit';\n```\n\n[Tautan dokumentasi](https://example.com/docs)\n\n[Tautan berbahaya](javascript:alert(1))\n\n<script>alert('tidak-boleh-dijalankan')</script>\n\n<img src=x onerror=alert(1)>",
  };
  const latestId = options.get("newid") === "1" ? "2610-aabbccddeeff0022" : "2610-aabbccddeeff0011";
  if (options.get("media") === "1")
    block.markdown = `## Media pengujian (fixture)

Gambar dan animasi berikut hanya untuk pengujian editor.

![Gambar fixture](/test/proof-fixture.svg)

![GIF fixture](/test/updates-demo-fixture.gif)

<video src="/test/updates-demo-fixture.mp4" autoplay muted loop playsinline></video>

<script>alert('tidak-boleh-dijalankan')</script>

<img src="/test/proof-fixture.svg" alt="HTML tersaring (fixture)" onerror="alert(1)">

<iframe src="https://example.com"></iframe>`;
  if (options.get("long") === "1")
    block.summary = "Ringkasan panjang untuk pengujian scroll dialog pada layar sempit. "
      .repeat(8)
      .slice(0, 500);
  const content = {
    target_roles: ["pic", "driver"],
    general: block,
    pic: {
      ...block,
      summary: options.get("long") === "1" ? block.summary : "Ringkasan PIC (fixture).",
    },
    driver: {
      ...block,
      summary: options.get("long") === "1" ? block.summary : "Ringkasan Driver (fixture).",
    },
    super_admin: { ...block, summary: "Blok admin privat (fixture)." },
  };
  const rows = Array.from({ length: 14 }, (_, index) => ({
    id: index === 0 ? latestId : `2610-${String(index).padStart(16, "0")}`,
    version: `2026.10/${14 - index}`,
    base_version: "2026.10",
    release_number: 14 - index,
    title:
      index === 0 ? "Riwayat operasional (fixture)" : `Pembaruan pengujian ${14 - index} (fixture)`,
    content: index === 0 ? content : { target_roles: ["all"], general: block },
    status: "published",
    publication_state: "published",
    publish_at: new Date(Date.UTC(2026, 0, 25 - index, 1)).toISOString(),
    created_at: "2026-01-01T01:00:00.000Z",
    updated_at: "2026-01-25T01:00:00.000Z",
    created_by: { id: user.id, name: "Admin fixture" },
  }));
  rows.push(
    ...["draft", "scheduled", "withdrawn"].map((state, index) => ({
      ...rows[1],
      id: `2610-bbccddeeff00000${index}`,
      version: `2026.11/${index + 1}`,
      base_version: "2026.11",
      release_number: index + 1,
      title: `${state} (fixture)`,
      status: state === "scheduled" ? "published" : state,
      publication_state: state,
      publish_at:
        state === "draft"
          ? null
          : state === "scheduled"
            ? "2099-01-01T01:00:00.000Z"
            : rows[1].publish_at,
    })),
  );
  let counter = 0;
  const manualFiles = [];
  function fail(status, message) {
    throw Object.assign(new Error(message), {
      response: { status, data: { success: false, message, data: null } },
    });
  }
  function publicRow(row) {
    const targets = row.content.target_roles;
    const roles = user.roles.filter((role) => targets.includes("all") || targets.includes(role));
    const visible = {};
    if (row.content.general) visible.general = row.content.general;
    for (const role of roles) if (row.content[role]) visible[role] = row.content[role];
    return {
      id: row.id,
      version: row.version,
      title: row.title,
      publish_at: row.publish_at,
      target_roles: targets.includes("all") ? ["all"] : roles,
      content: visible,
    };
  }
  api.defaults.adapter = async (config) => {
    window.dispatchEvent(
      new CustomEvent("spid:fixture-request", {
        detail: {
          method: config.method.toUpperCase(),
          url: config.url,
          params: config.params ?? {},
          body:
            config.data instanceof FormData
              ? Object.fromEntries(
                  [...config.data.entries()].map(([key, value]) => [
                    key,
                    value instanceof File
                      ? { name: value.name, size: value.size, type: value.type }
                      : value,
                  ]),
                )
              : config.data
                ? JSON.parse(config.data)
                : undefined,
        },
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (config.signal?.aborted) throw new Error("Request cancelled");
    const path = config.url;
    const media =
      path === "/admin/files" || path === "/admin/images" || path.startsWith("/admin/images/");
    const admin = path.startsWith("/admin/updates") || media;
    if (!path.startsWith("/updates") && !admin) fail(404, "Endpoint di luar fixture pengujian.");
    if (admin && !user.roles.includes("super_admin")) fail(403, "Akses ditolak");
    if (options.get("error") === "1" && config.method === "get")
      fail(503, "Simulasi koneksi terputus (fixture).");
    let data;
    if (media && config.method === "post" && path === "/admin/files") {
      if (options.get("upload_error") === "1")
        fail(502, "Simulasi server penyimpanan tidak tersedia (fixture).");
      const file = config.data.get("file");
      if (!file) fail(400, "Pilih satu file.");
      if (file.size > 10 * 1024 * 1024) fail(413, "Ukuran file maksimal 10 MB.");
      counter++;
      data = {
        id: counter,
        image_management_id: counter,
        file_name: `manual-fixture-${counter}.bin`,
        image_url: `https://example.com/manual-fixture-${counter}.bin`,
        source_type: "manual",
        source_row_id: null,
        mime_type: "application/octet-stream",
        file_size: file.size,
        created_at: new Date().toISOString(),
        uploadedBy: { id: user.id, name: user.name },
        deleted_at: null,
      };
      manualFiles.unshift(data);
    } else if (media && config.method === "get" && path === "/admin/images") {
      const params = config.params ?? {};
      const matches = manualFiles.filter(
        (file) =>
          (!params.source_type || file.source_type === params.source_type) &&
          (!params.q || file.file_name.includes(params.q)),
      );
      data = {
        rows: matches,
        pagination: {
          page: 1,
          limit: 20,
          totalData: matches.length,
          totalPage: matches.length ? 1 : 0,
        },
      };
    } else if (media && config.method === "get") {
      data = manualFiles.find((file) => String(file.id) === path.split("/").at(-1));
      if (!data) fail(404, "File fixture tidak ditemukan.");
    } else if (config.method === "get" && path.endsWith("/base-versions")) {
      data = {
        rows: [...new Set(rows.map((row) => row.base_version))].map((base_version) => ({
          base_version,
          latest_release_number: Math.max(
            ...rows
              .filter((row) => row.base_version === base_version)
              .map((row) => row.release_number),
          ),
        })),
      };
    } else if (config.method === "get") {
      const visible = admin
        ? rows
        : rows.filter(
            (row) =>
              row.status === "published" &&
              new Date(row.publish_at).getTime() <= Date.now() &&
              (row.content.target_roles.includes("all") ||
                row.content.target_roles.some((role) => user.roles.includes(role))),
          );
      if (path.endsWith("/latest"))
        data = options.get("empty") === "1" ? null : visible[0] ? publicRow(visible[0]) : null;
      else if (path === "/updates" || path === "/admin/updates") {
        const params = config.params ?? {};
        if (
          Object.keys(params).some(
            (key) =>
              !["page", "limit", "q", ...(admin ? ["status", "base_version"] : [])].includes(key),
          )
        )
          fail(400, "Query tidak dikenal.");
        const matches =
          options.get("empty") === "1"
            ? []
            : visible.filter(
                (row) =>
                  (!params.q ||
                    `${row.title} ${row.version}`.toLowerCase().includes(params.q.toLowerCase())) &&
                  (!params.status || row.publication_state === params.status) &&
                  (!params.base_version || row.base_version === params.base_version),
              );
        const page = Number(params.page ?? 1);
        const limit = Number(params.limit ?? 10);
        data = {
          rows: matches
            .slice((page - 1) * limit, page * limit)
            .map((row) =>
              admin
                ? { ...row, target_roles: row.content.target_roles, content: undefined }
                : publicRow(row),
            ),
          pagination: {
            page,
            limit,
            totalData: matches.length,
            totalPage: Math.ceil(matches.length / limit),
          },
        };
      } else {
        const row = visible.find((row) => row.id === path.split("/").at(-1));
        if (!row) fail(404, "Pembaruan tidak ditemukan");
        data = admin ? { ...row, target_roles: row.content.target_roles } : publicRow(row);
      }
    } else if (config.method === "post" && path === "/admin/updates") {
      const payload = JSON.parse(config.data);
      const previous = rows.filter((row) => row.base_version === payload.base_version);
      if (
        (payload.mode === "new" && previous.length) ||
        (payload.mode === "existing" && !previous.length)
      )
        fail(409, "Mode dan versi utama tidak sesuai (fixture). Konten form tetap tersimpan.");
      const release = previous.length
        ? Math.max(...previous.map((row) => row.release_number)) + 1
        : 1;
      counter++;
      data = {
        ...rows[1],
        ...payload,
        id: `2610-cc${String(counter).padStart(14, "0")}`,
        version: `${payload.base_version}/${release}`,
        release_number: release,
        status: "draft",
        publication_state: "draft",
        publish_at: null,
      };
      delete data.mode;
      rows.unshift(data);
    } else {
      const id = path.split("/")[3];
      const row = rows.find((entry) => entry.id === id);
      if (!row) fail(404, "Pembaruan tidak ditemukan");
      if (config.method === "delete") {
        if (row.publication_state !== "draft") fail(409, "Hanya draft dapat dihapus.");
        rows.splice(rows.indexOf(row), 1);
        data = null;
      } else if (config.method === "patch") {
        const payload = JSON.parse(config.data);
        if (row.publication_state === "withdrawn")
          fail(409, "Pembaruan ditarik tidak dapat diedit.");
        Object.assign(row, payload);
        data = row;
      } else if (path.endsWith("/cancel-schedule")) {
        if (row.publication_state !== "scheduled") fail(409, "Hanya scheduled dapat dibatalkan.");
        Object.assign(row, { status: "draft", publication_state: "draft", publish_at: null });
        data = row;
      } else if (path.endsWith("/withdraw")) {
        if (row.publication_state !== "published") fail(409, "Hanya published dapat ditarik.");
        Object.assign(row, { status: "withdrawn", publication_state: "withdrawn" });
        data = row;
      } else if (path.endsWith("/publish")) {
        if (row.publication_state !== "draft") fail(409, "Hanya draft dapat diterbitkan.");
        const payload = JSON.parse(config.data);
        Object.assign(row, {
          status: "published",
          publish_at: payload.publish_at ?? new Date().toISOString(),
          publication_state:
            payload.publish_at && new Date(payload.publish_at).getTime() > Date.now()
              ? "scheduled"
              : "published",
        });
        data = row;
      } else fail(404, "Endpoint fixture tidak tersedia.");
    }
    return {
      data: { success: true, message: "Respons fixture", data: JSON.parse(JSON.stringify(data)) },
      status: config.method === "post" && path === "/admin/updates" ? 201 : 200,
      statusText: "OK",
      headers: {},
      config,
    };
  };
}
