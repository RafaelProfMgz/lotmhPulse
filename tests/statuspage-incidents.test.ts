import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeIncident } from "../src/lib/statuspage-incidents.ts";
const fixture = {
  id: "incident-1",
  name: "API disruption",
  status: "identified",
  impact: "major",
  started_at: "2026-11-16T12:00:00Z",
  updated_at: "2026-11-16T14:00:00Z",
  incident_updates: [
    {
      id: "first",
      status: "investigating",
      body: "Investigating.",
      created_at: "2026-11-16T12:00:00Z",
    },
    {
      id: "second",
      status: "identified",
      body: "Cause identified.",
      display_at: "2026-11-16T14:00:00Z",
    },
    { id: "invalid", body: "Missing timestamp" },
  ],
};
test("preserve provider chronology and ignore malformed updates", () => {
  const result = normalizeIncident(fixture, "github")!;
  assert.equal(result.incident.status, "outage");
  assert.equal(result.incident.message, "Cause identified.");
  assert.deepEqual(
    result.details.updates.map((u) => u.id),
    ["second", "first"],
  );
  assert.equal(result.details.sourceCreatedAt, "2026-11-16T12:00:00.000Z");
});
test("resolved incidents and scheduled maintenance have independent states", () => {
  assert.equal(
    normalizeIncident({ ...fixture, status: "resolved" }, "github")?.incident
      .status,
    "operational",
  );
  assert.equal(
    normalizeIncident({ ...fixture, status: "in_progress" }, "github")?.incident
      .status,
    "maintenance",
  );
  assert.equal(
    normalizeIncident({ ...fixture, impact: "none" }, "github")?.incident
      .status,
    "degraded",
  );
  assert.equal(normalizeIncident(null, "github"), null);
  assert.equal(normalizeIncident({ id: "bad" }, "github"), null);
});
