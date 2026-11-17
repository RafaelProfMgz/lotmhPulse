import { test } from "node:test";
import assert from "node:assert/strict";
import { dailyHistory } from "../src/lib/status-history.ts";
test("unobserved days remain unknown and the worst daily state wins", () => {
  const days = dailyHistory(
    [
      { status: "operational", at: "2026-11-17T01:00:00Z" },
      { status: "outage", at: "2026-11-17T02:00:00Z" },
      { status: "operational", at: "2026-11-17T03:00:00Z" },
    ],
    new Date("2026-11-17T18:00:00Z"),
    7,
  );
  assert.equal(days.length, 7);
  assert.equal(days[0].date, "2026-11-11");
  assert.ok(
    days
      .slice(0, -1)
      .every((day) => day.status === "unknown" && day.count === 0),
  );
  assert.equal(days[6].status, "outage");
  assert.equal(days[6].count, 3);
});
test("day buckets use UTC and ignore malformed timestamps", () => {
  const days = dailyHistory(
    [
      { status: "degraded", at: "2026-11-16T23:00:00-04:00" },
      { status: "outage", at: "invalid" },
    ],
    new Date("2026-11-17T18:00:00Z"),
    7,
  );
  assert.equal(days[6].status, "degraded");
  assert.equal(days[6].count, 1);
  assert.equal(days[5].status, "unknown");
});
