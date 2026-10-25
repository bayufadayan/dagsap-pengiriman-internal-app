import assert from "node:assert/strict";
import test from "node:test";

import {
  getWibDate,
  groupCourierHistory,
  readHistoryQuery,
  resolveHistoryMediaUrl,
} from "../src/features/history/helper/historyHelper.js";

test("box query whitelists API parameters and preserves independent pages", () => {
  assert.deepEqual(
    readHistoryQuery(
      new URLSearchParams("tab=incoming&outgoing_page=3&incoming_page=2&q= box &user_id=other"),
      "boxes",
    ),
    {
      q: "box",
      limit: 10,
      outgoing_page: 3,
      incoming_page: 2,
    },
  );
});

test("URL parsing defaults invalid numbers, dates and unsupported trip types", () => {
  for (const value of ["0", "-1", "1.5", "no", "1000001"]) {
    assert.equal(readHistoryQuery(new URLSearchParams(`page=${value}`), "courier").page, 1);
  }
  const query = readHistoryQuery(
    new URLSearchParams("type=executive&limit=101&date_from=2026-02-30&date_to=invalid"),
    "trips",
  );
  assert.deepEqual(query, { q: "", limit: 10, page: 1, type: "standard" });
  assert.equal(
    readHistoryQuery(new URLSearchParams("date_from=2026-10-25&date_to=2026-10-24"), "courier")
      .date_from,
    undefined,
  );
  assert.equal(
    readHistoryQuery(new URLSearchParams("date_from=2024-02-29&limit=100"), "courier").date_from,
    "2024-02-29",
  );
});

test("WIB dates handle UTC midnight boundaries regardless of device timezone", () => {
  assert.equal(getWibDate("2026-10-24T16:59:59Z"), "2026-10-24");
  assert.equal(getWibDate("2026-10-24T17:00:00Z"), "2026-10-25");
  assert.equal(getWibDate(null), "");
  assert.equal(getWibDate("invalid"), "");
});

test("courier grouping preserves order, distinct bag activities and page-only counts", () => {
  const rows = [
    { courier_bag_id: 3, id: "same-shipment", delivered_at: "2026-10-25T03:00:00Z" },
    { courier_bag_id: 2, id: "same-shipment", delivered_at: "2026-10-24T17:00:00Z" },
    { courier_bag_id: 1, delivered_at: "2026-10-24T16:59:59Z" },
  ];
  const groups = groupCourierHistory(rows, new Date("2026-10-25T05:00:00Z"));
  assert.equal(groups.length, 2);
  assert.equal(groups[0].isToday, true);
  assert.equal(groups[0].rows.length, 2);
  assert.deepEqual(
    groups[0].rows.map((row) => row.courier_bag_id),
    [3, 2],
  );
  assert.match(groups[1].label, /^Kemarin/);
  assert.equal(groups[1].isToday, false);
  assert.deepEqual(groupCourierHistory([]), []);
});

test("courier grouping handles month/year rollover and missing delivery timestamps", () => {
  const groups = groupCourierHistory(
    [{ delivered_at: "2025-12-31T10:00:00Z" }, { delivered_at: null }],
    new Date("2025-12-31T18:00:00Z"),
  );
  assert.match(groups[0].label, /^Kemarin/);
  assert.equal(groups[1].label, "Tanggal penyerahan tidak tersedia");
});

test("media URLs use API host for relative uploads without duplicating api", () => {
  assert.equal(
    resolveHistoryMediaUrl(
      "/uploads/proof.jpg",
      "https://api.example.test/api",
      "https://frontend.example.test",
    ),
    "https://api.example.test/uploads/proof.jpg",
  );
  assert.equal(
    resolveHistoryMediaUrl(
      "uploads/proof.jpg",
      "https://api.example.test/api",
      "https://frontend.example.test",
    ),
    "https://api.example.test/uploads/proof.jpg",
  );
  assert.equal(
    resolveHistoryMediaUrl(
      "https://media.example.test/proof.jpg",
      "/api",
      "https://frontend.example.test",
    ),
    "https://media.example.test/proof.jpg",
  );
  assert.equal(resolveHistoryMediaUrl(null, "/api", "https://frontend.example.test"), "");
  assert.equal(
    resolveHistoryMediaUrl("javascript:alert(1)", "/api", "https://frontend.example.test"),
    "",
  );
});
