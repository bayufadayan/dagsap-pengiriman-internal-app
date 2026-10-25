import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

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

test("read marker uses user and update ID, not version, and persists between mounts", () => {
  const values = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) },
  });
  assert.equal(isUpdateRead("reader-one", "update-one"), false);
  assert.equal(markUpdateRead("reader-one", "update-one"), true);
  assert.equal(values.get(updateReadKey("reader-one", "update-one")), "1");
  assert.equal(isUpdateRead("reader-one", "update-one"), true);
  assert.equal(isUpdateRead("reader-two", "update-one"), false);
  assert.equal(isUpdateRead("reader-one", "update-two"), false);
});

test("blocked localStorage falls back to session read state without crashing", () => {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Blocked storage");
    },
  });
  assert.equal(isUpdateRead("blocked-reader", "one"), false);
  assert.equal(markUpdateRead("blocked-reader", "one"), false);
  assert.equal(isUpdateRead("blocked-reader", "one"), true);
  assert.equal(isUpdateRead("blocked-reader", "two"), false);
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

test("Markdown dependency configuration blocks raw HTML and dangerous protocols, preserves GFM", () => {
  const source = readFileSync(
    new URL("../src/features/updates/components/UpdateMarkdown.jsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /skipHtml/);
  assert.doesNotMatch(source, /dangerouslySetInnerHTML|rehypeRaw/);
  for (const url of ["javascript:alert(1)", "vbscript:msgbox(1)", "data:text/html,test"])
    assert.equal(defaultUrlTransform(url), "");
  const html = renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      { skipHtml: true, remarkPlugins: [remarkGfm], disallowedElements: ["img", "input"] },
      "## Test\n\n**Bold** and *italic*\n\n> Note\n\n| A | B |\n|---|---|\n| C | D |\n\n```js\nconst value = 1;\n```\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[Bad](javascript:alert(1))",
    ),
  );
  assert.match(html, /<table>/);
  assert.match(html, /<blockquote>/);
  assert.match(html, /<pre>/);
  assert.match(html, /<strong>Bold<\/strong>/);
  assert.doesNotMatch(html, /<script|<img|onerror|href="javascript:/);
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
