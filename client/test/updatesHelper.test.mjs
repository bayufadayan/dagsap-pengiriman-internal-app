import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";

import { updateMarkdownOptions } from "../src/features/updates/helper/updateMarkdownOptions.js";
import { insertUpdateVideo } from "../src/features/updates/helper/insertUpdateVideo.js";

import {
  isUpdateRead,
  markUpdateRead,
  updateReadKey,
} from "../src/features/updates/helper/updateReadStorage.js";
import { trapUpdateDialogFocus } from "../src/features/updates/helper/updateDialogFocus.js";
import {
  buildUpdateContent,
  CONTENT_SECTIONS,
  formatUpdateTime,
  fromWibInput,
  getContentSections,
  getEffectiveState,
  getUpdateError,
  makeEditorContent,
  readUpdatesQuery,
  toWibInput,
  validateUpdatePayload,
} from "../src/features/updates/helper/updatesHelper.js";

const block = { summary: "Ringkasan", markdown: "\n## Konten\n\n```js\nconst value = 1;\n```\n" };
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
afterEach(() => {
  if (originalStorage) Object.defineProperty(globalThis, "localStorage", originalStorage);
  else delete globalThis.localStorage;
});

test("stable content tabs use returned blocks, not role or target order", () => {
  assert.deepEqual(
    getContentSections({ driver: block, pic: block, general: block }).map(({ key }) => key),
    ["general", "pic", "driver"],
  );
  assert.deepEqual(
    getContentSections({ pic: block }).map(({ key }) => key),
    ["pic"],
  );
  assert.deepEqual(getContentSections({ target_roles: ["driver"] }), []);
});

test("public queries whitelist only q/page/limit and normalize invalid URL input", () => {
  assert.deepEqual(
    readUpdatesQuery(new URLSearchParams("page=2&q=Riwayat&status=draft&sort_by=title&roles=pic")),
    { page: 2, limit: 10, q: "Riwayat" },
  );
  for (const value of ["-1", "abc", "1.5", "1000001"])
    assert.equal(readUpdatesQuery(new URLSearchParams(`page=${value}`)).page, 1);
  assert.equal(readUpdatesQuery(new URLSearchParams({ q: "a".repeat(200) })).q.length, 120);
});

test("admin queries support effective status/base but never unsupported sorting", () => {
  assert.deepEqual(
    readUpdatesQuery(
      new URLSearchParams("status=scheduled&base_version=2026.10&sort_order=ASC"),
      true,
    ),
    { page: 1, limit: 10, q: "", status: "scheduled", base_version: "2026.10" },
  );
  assert.deepEqual(
    readUpdatesQuery(new URLSearchParams("status=__proto__&base_version=2026.13"), true),
    { page: 1, limit: 10, q: "" },
  );
});

test("WIB input 08:00 maps to correct UTC instant independently of browser timezone", () => {
  assert.equal(fromWibInput("2026-11-01T08:00"), "2026-11-01T08:00:00+07:00");
  assert.equal(
    new Date(fromWibInput("2026-11-01T08:00")).toISOString(),
    "2026-11-01T01:00:00.000Z",
  );
  assert.equal(toWibInput("2026-10-31T18:30:00.000Z"), "2026-11-01T01:30");
  assert.match(formatUpdateTime("2026-11-01T01:00:00.000Z"), /08[.:]00.*WIB/);
});

test("invalid dates, nonexistent calendar days and ambiguous local strings are rejected", () => {
  for (const value of [
    "2026-02-30T08:00",
    "2026-11-01T25:00",
    "01/11/2026 08:00",
    "2026-11-01",
    "",
  ])
    assert.equal(fromWibInput(value), null);
  assert.equal(toWibInput(null), "");
});

test("scheduled state crosses its boundary without changing the persisted DB status", () => {
  const row = {
    status: "published",
    publication_state: "scheduled",
    publish_at: "2026-11-01T01:00:00.000Z",
  };
  const time = new Date(row.publish_at).getTime();
  assert.equal(getEffectiveState(row, time - 1), "scheduled");
  assert.equal(getEffectiveState(row, time), "published");
  assert.equal(
    getEffectiveState({ ...row, status: "withdrawn", publication_state: "withdrawn" }, time),
    "withdrawn",
  );
});

test("editor preserves every optional section and raw Markdown across full content replacement", () => {
  const sections = makeEditorContent({ general: block, super_admin: block });
  assert.equal(Object.keys(sections).length, 6);
  const content = buildUpdateContent(["pic"], sections);
  assert.equal(content.general.markdown, block.markdown);
  assert.deepEqual(content.super_admin, block);
  assert.equal(content.pic, undefined);
  assert.deepEqual(content.target_roles, ["pic"]);
});

test("general covers all recipients, so role Markdown is not mandatory", () => {
  assert.deepEqual(buildUpdateContent(["all"], makeEditorContent({ general: block })), {
    target_roles: ["all"],
    general: block,
  });
  assert.doesNotThrow(() =>
    buildUpdateContent(["pic", "driver"], makeEditorContent({ general: block })),
  );
});

test("role-only content must cover each target; all without general requires all five", () => {
  assert.throws(
    () => buildUpdateContent(["pic", "driver"], makeEditorContent({ pic: block })),
    /Driver/,
  );
  const roles = Object.fromEntries(CONTENT_SECTIONS.slice(1).map(({ key }) => [key, block]));
  assert.doesNotThrow(() => buildUpdateContent(["all"], makeEditorContent(roles)));
  assert.throws(() => buildUpdateContent(["all"], makeEditorContent({ pic: block })), /User/);
});

test("audience rejects unknown, duplicate, empty, and all mixed with specific targets", () => {
  for (const roles of [[], ["pic", "pic"], ["all", "pic"], ["other"]])
    assert.throws(() => buildUpdateContent(roles, makeEditorContent({ general: block })));
});

test("empty blocks are omitted; incomplete and excessive blocks are not silently discarded", () => {
  assert.equal(buildUpdateContent(["pic"], makeEditorContent({ pic: block })).general, undefined);
  for (const partial of [
    { summary: "Ringkasan", markdown: "" },
    { summary: "", markdown: "Isi" },
    { summary: "a".repeat(501), markdown: "Isi" },
    { summary: "Ringkasan", markdown: "a".repeat(20001) },
  ])
    assert.throws(() => buildUpdateContent(["pic"], makeEditorContent({ pic: partial })));
});

test("payload validates title, base month and total UTF-8 request byte size", () => {
  assert.doesNotThrow(() =>
    validateUpdatePayload({
      title: "Judul",
      mode: "new",
      base_version: "2026.10",
      content: { target_roles: ["all"], general: block },
    }),
  );
  assert.throws(() => validateUpdatePayload({ title: " " }), /Judul/);
  assert.throws(
    () => validateUpdatePayload({ title: "Judul", base_version: "2026.13" }),
    /YYYY.MM/,
  );
  assert.throws(
    () => validateUpdatePayload({ title: "Judul", content: "中".repeat(40000) }),
    /100 KB/,
  );
});

test("one JSON read marker per user persists and is overwritten only by newer versions", async () => {
  const values = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) },
  });
  const first = { id: "update-one", version: "2026.10/2" };
  const next = { id: "update-two", version: "2026.10/10" };
  assert.equal(isUpdateRead("reader-one", first), false);
  assert.equal(values.size, 0);
  assert.equal(markUpdateRead("reader-one", first), true);
  assert.equal(updateReadKey("reader-one"), "spid:update:read:reader-one");
  assert.deepEqual(JSON.parse(values.get(updateReadKey("reader-one"))), {
    update_id: first.id,
    version: first.version,
  });
  const reloaded = await import("../src/features/updates/helper/updateReadStorage.js?reload-test");
  assert.equal(reloaded.isUpdateRead("reader-one", first), true);
  assert.equal(isUpdateRead("reader-two", first), false);
  assert.equal(isUpdateRead("reader-one", next), false);
  assert.equal(markUpdateRead("reader-one", next), true);
  assert.equal(values.size, 1);
  assert.deepEqual(JSON.parse(values.get(updateReadKey("reader-one"))), {
    update_id: next.id,
    version: next.version,
  });
  assert.equal(isUpdateRead("reader-one", first), true);
  assert.equal(markUpdateRead("reader-one", first), true);
  assert.equal(JSON.parse(values.get(updateReadKey("reader-one"))).version, next.version);
});

test("read versions compare year, month and release numerically, including equal-version IDs", () => {
  const values = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) },
  });
  markUpdateRead("version-reader", { id: "current", version: "2026.10/10" });
  for (const version of ["2025.12/100", "2026.09/99", "2026.10/2", "2026.10/10"])
    assert.equal(isUpdateRead("version-reader", { id: version, version }), true);
  for (const version of ["2026.10/11", "2026.11/1", "2027.01/1", "bad", "2026.13/1"])
    assert.equal(isUpdateRead("version-reader", { id: version, version }), false);
});

test("missing or malformed read JSON stays unread without creating a marker", () => {
  const key = updateReadKey("malformed-reader");
  const update = { id: "unread", version: "2026.10/1" };
  const values = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (name) => values.get(name) },
  });
  for (const value of [undefined, "{", "null", "1", "[]", "{}", '{"version":"bad"}']) {
    values.set(key, value);
    assert.equal(isUpdateRead("malformed-reader", update), false);
    assert.equal(values.get(key), value);
  }
});

test("legacy per-update markers remain recognized without writing more legacy keys", () => {
  const userId = "legacy-reader";
  const update = { id: "legacy-update", version: "2026.10/1" };
  const legacyKey = `${updateReadKey(userId)}:${update.id}`;
  const values = new Map([[legacyKey, "1"]]);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) },
  });
  assert.equal(isUpdateRead(userId, update), true);
  assert.equal(values.size, 1);
  assert.equal(isUpdateRead(userId, { id: "new-update", version: "2026.10/2" }), false);
  assert.equal(markUpdateRead(userId, update), true);
  assert.deepEqual(JSON.parse(values.get(updateReadKey(userId))), {
    update_id: update.id,
    version: update.version,
  });
  assert.equal(values.get(legacyKey), "1");
});

test("newer cross-tab markers and read-only storage preserve the highest acknowledged version", () => {
  const userId = "cross-tab-reader";
  const key = updateReadKey(userId);
  const first = { id: "first", version: "2026.10/2" };
  const next = { id: "next", version: "2026.10/10" };
  const values = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (name) => values.get(name),
      setItem: (name, value) => values.set(name, value),
    },
  });
  markUpdateRead(userId, first);
  values.set(key, JSON.stringify({ update_id: next.id, version: next.version }));
  assert.equal(isUpdateRead(userId, next), true);
  markUpdateRead(userId, first);
  assert.equal(JSON.parse(values.get(key)).version, next.version);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (name) => values.get(name),
      setItem() {
        throw new Error("Read-only storage");
      },
    },
  });
  const latest = { id: "latest", version: "2026.10/11" };
  assert.equal(markUpdateRead(userId, latest), false);
  assert.equal(isUpdateRead(userId, latest), true);
  assert.equal(isUpdateRead(userId, { id: "future", version: "2026.10/12" }), false);
  assert.equal(JSON.parse(values.get(key)).version, next.version);
});

test("blocked localStorage falls back to session read state without crashing", () => {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Blocked storage");
    },
  });
  const first = { id: "one", version: "2026.10/1" };
  const next = { id: "two", version: "2026.10/2" };
  assert.equal(isUpdateRead("blocked-reader", first), false);
  assert.equal(markUpdateRead("blocked-reader", first), false);
  assert.equal(isUpdateRead("blocked-reader", first), true);
  assert.equal(isUpdateRead("blocked-reader", next), false);
});

test("404 and field validation errors follow status, not matching backend message text", () => {
  assert.match(
    getUpdateError({ response: { status: 404, data: { message: "Anything" } } }),
    /tidak tersedia/,
  );
  assert.match(
    getUpdateError({
      response: {
        status: 400,
        data: { message: "Validasi", data: [{ field: "title", message: "Wajib" }] },
      },
    }),
    /title: Wajib/,
  );
  assert.equal(
    getUpdateError({ response: { status: 409, data: { message: "Conflict from API" } } }),
    "Conflict from API",
  );
});

test("Markdown preserves GFM and sanitizes embedded HTML", () => {
  const source = readFileSync(
    new URL("../src/features/updates/components/UpdateMarkdown.jsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /updateMarkdownOptions/);
  assert.doesNotMatch(source, /dangerouslySetInnerHTML|skipHtml/);
  for (const url of ["javascript:alert(1)", "vbscript:msgbox(1)", "data:text/html,test"])
    assert.equal(defaultUrlTransform(url), "");
  const html = renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      updateMarkdownOptions,
      "## Test\n\n**Bold** and *italic*\n\n> Note\n\n| A | B |\n|---|---|\n| C | D |\n\n```js\nconst value = 1;\n```\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[Bad](javascript:alert(1))",
    ),
  );
  assert.match(html, /<table>/);
  assert.match(html, /<blockquote>/);
  assert.match(html, /<pre>/);
  assert.match(html, /<strong>Bold<\/strong>/);
  assert.match(html, /<img src="x"/);
  assert.doesNotMatch(html, /<script|onerror|href="javascript:/);
});

test("Markdown supports images, GIF and video attributes without permitting executable HTML", () => {
  const html = renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      updateMarkdownOptions,
      '![Demo](https://example.com/demo.gif)\n\n<video src="https://example.com/demo.mp4" poster="https://example.com/poster.png" autoplay muted loop playsinline onplay="alert(1)" style="position:fixed"><source src="https://example.com/demo.webm" type="video/webm"></video>\n\n<video controls preload="metadata" src="/demo.mp4"></video>\n\n<iframe src="https://example.com"></iframe><script>alert(1)</script><style>body{display:none}</style>\n\n<img src="javascript:alert(1)" onerror="alert(1)"><video src="data:text/html,test" poster="javascript:alert(1)"></video>\n\n- [x] Termasuk checklist',
    ),
  );
  assert.match(html, /<img src="https:\/\/example.com\/demo.gif" alt="Demo"/);
  for (const attribute of ["autoPlay", "muted", "loop", "playsInline"])
    assert.match(html, new RegExp(`${attribute}=""`, "i"));
  assert.match(html, /<source src="https:\/\/example.com\/demo.webm" type="video\/webm"/);
  assert.match(html, /controls="" preload="metadata" src="\/demo.mp4"/);
  assert.match(html, /type="checkbox" disabled="" checked=""/);
  assert.doesNotMatch(
    html,
    /<iframe|<script|<style|onplay|onerror|style=|(?:src|poster)="(?:javascript|data):/i,
  );
});

test("video command inserts at the selection and selects only its URL", () => {
  for (const [text, start, end] of [
    ["", 0, 0],
    ["Awal akhir", 5, 5],
    ["https://example.com/demo.mp4", 0, 28],
  ]) {
    let result = text;
    let selection;
    insertUpdateVideo(
      { text, selectedText: text.slice(start, end), selection: { start, end } },
      {
        replaceSelection(markup) {
          result = text.slice(0, start) + markup + text.slice(end);
        },
        setSelectionRange(range) {
          selection = range;
        },
      },
    );
    const url = text.slice(start, end) || "URL_VIDEO";
    assert.ok(result.includes(`<video src="${url}" autoplay muted loop playsinline></video>`));
    assert.equal(result.slice(selection.start, selection.end), url);
    assert.ok(result.startsWith(text.slice(0, start)));
    assert.ok(result.endsWith(text.slice(end)));
  }
});

test("routes and global integration preserve admin guards and one announcement instance", () => {
  const routes = readFileSync(new URL("../src/app/routes.jsx", import.meta.url), "utf8");
  for (const path of [
    "/updates",
    "/updates/:id",
    "/admin/updates",
    "/admin/updates/new",
    "/admin/updates/:id",
    "/admin/updates/:id/edit",
  ])
    assert.ok(routes.includes(`path="${path}"`));
  const layout = readFileSync(new URL("../src/layouts/MainLayout.jsx", import.meta.url), "utf8");
  assert.equal((layout.match(/<GlobalAnnouncement/g) ?? []).length, 1);
  const global = readFileSync(
    new URL("../src/features/updates/components/GlobalAnnouncement.jsx", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(global, /setInterval|useLocation|getUpdates\(/);
  assert.match(global, /isCreateShipmentModalOpen/);
});

test("dialog Tab and Shift+Tab wrap visible enabled controls and ignore hidden controls", () => {
  let focused;
  let prevented = 0;
  const first = {
    getClientRects: () => [1],
    focus: () => {
      focused = "first";
    },
  };
  const last = {
    getClientRects: () => [1],
    focus: () => {
      focused = "last";
    },
  };
  const hidden = {
    getClientRects: () => [],
    focus: () => {
      focused = "hidden";
    },
  };
  const dialog = {
    querySelectorAll: () => [hidden, first, last],
    ownerDocument: { activeElement: last },
  };
  const event = {
    key: "Tab",
    currentTarget: dialog,
    preventDefault: () => {
      prevented++;
    },
  };
  trapUpdateDialogFocus(event);
  assert.equal(focused, "first");
  dialog.ownerDocument.activeElement = first;
  trapUpdateDialogFocus({ ...event, shiftKey: true });
  assert.equal(focused, "last");
  assert.equal(prevented, 2);
  trapUpdateDialogFocus({ ...event, key: "Enter" });
  assert.equal(prevented, 2);
});
