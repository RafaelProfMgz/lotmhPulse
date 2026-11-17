import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  recordIncident,
  recordSnapshot,
  readIncidents,
  readSnapshots,
} from "../src/lib/store.ts";
const directory = mkdtempSync(join(tmpdir(), "pulse-store-test-"));
process.env.PULSE_DATA_DIR = directory;
after(() => rmSync(directory, { recursive: true, force: true }));
test("duplicate events update one incident and preserve its creation time", () => {
  const event = {
    id: "test-1",
    service: "github",
    title: "API latency",
    message: "Investigating",
    status: "degraded" as const,
  };
  recordIncident(event);
  const first = readIncidents()[0];
  recordIncident(event);
  assert.equal(readIncidents().length, 1);
  assert.equal(readIncidents()[0].updatedAt, first.updatedAt);
  recordIncident({ ...event, status: "operational", message: "Resolved" });
  const resolved = readIncidents()[0];
  assert.equal(resolved.status, "operational");
  assert.equal(resolved.createdAt, first.createdAt);
});
test("history records changes without duplicating repeated observations", () => {
  recordSnapshot("github", "degraded", "webhook");
  recordSnapshot("github", "degraded", "webhook");
  recordSnapshot("github", "operational", "webhook");
  const snapshot = readSnapshots().find((s) => s.service === "github")!;
  assert.equal(snapshot.status, "operational");
  assert.equal(snapshot.source, "webhook");
  assert.deepEqual(
    snapshot.history.map((h) => h.status),
    ["degraded", "operational"],
  );
});

test("provider components persist independently of aggregate observations", async () => {
  const { recordComponents } = await import("../src/lib/store.ts");
  const components = [
    {
      id: "actions",
      name: "Actions",
      status: "degraded" as const,
      group: false,
      groupId: null,
      position: 1,
      updatedAt: new Date().toISOString(),
    },
  ];
  recordComponents("github", components);
  assert.deepEqual(
    readSnapshots().find((s) => s.service === "github")?.components,
    components,
  );
  recordComponents("github", []);
  assert.deepEqual(
    readSnapshots().find((s) => s.service === "github")?.components,
    [],
  );
});

test("component histories are isolated by provider and only sent on detail requests", async () => {
  const { recordComponents } = await import("../src/lib/store.ts");
  const component = {
    id: "api",
    name: "API",
    status: "operational" as const,
    group: false,
    groupId: null,
    position: 1,
    updatedAt: new Date().toISOString(),
  };
  recordSnapshot("vercel", "operational", "statuspage");
  recordComponents("github", [component]);
  recordComponents("github", [component]);
  recordComponents("github", [{ ...component, status: "outage" }]);
  recordComponents("vercel", [component]);
  assert.equal(
    readSnapshots().find((s) => s.service === "github")?.components?.[0]
      .history,
    undefined,
  );
  assert.deepEqual(
    readSnapshots("github")[0].components?.[0].history?.map(
      (item) => item.status,
    ),
    ["operational", "outage"],
  );
  assert.deepEqual(
    readSnapshots("vercel")[0].components?.[0].history?.map(
      (item) => item.status,
    ),
    ["operational"],
  );
});
test("incident details retain source timestamps and are filtered by service", async () => {
  const { recordIncidentDetails } = await import("../src/lib/store.ts");
  recordIncident({
    id: "provider-1",
    service: "github",
    title: "Resolved API incident",
    message: "Resolved.",
    status: "operational",
  });
  recordIncidentDetails("github", "provider-1", {
    sourceCreatedAt: "2026-11-16T11:00:00Z",
    sourceUpdatedAt: "2026-11-16T12:00:00Z",
    updates: [
      {
        id: "update-1",
        stage: "resolved",
        message: "Resolved.",
        at: "2026-11-16T12:00:00Z",
      },
    ],
  });
  assert.equal(
    readIncidents("github").find((i) => i.id === "provider-1")?.updates?.[0]
      .stage,
    "resolved",
  );
  assert.ok(readIncidents("vercel").every((i) => i.service === "vercel"));
});

test("snapshot observations are plain objects that can cross the server/client boundary", () => {
  const snapshot = readSnapshots("github")[0];
  assert.equal(Object.getPrototypeOf(snapshot.history[0]), Object.prototype);
  assert.equal(
    Object.getPrototypeOf(snapshot.components![0].history![0]),
    Object.prototype,
  );
});

test("RSS revisions can be ordered separately from incident creation dates", async () => {
  const { recordIncidentDetails } = await import("../src/lib/store.ts");
  for (const [id, created, updated] of [
    ["newer-incident", "2026-11-16T10:00:00Z", "2026-11-16T11:00:00Z"],
    ["older-updated", "2026-11-15T10:00:00Z", "2026-11-17T12:00:00Z"],
  ]) {
    recordIncident({
      id,
      service: "asaas",
      title: id,
      message: "Update",
      status: "operational",
    });
    recordIncidentDetails("asaas", id, {
      sourceCreatedAt: created,
      sourceUpdatedAt: updated,
      updates: [],
    });
  }
  assert.equal(readIncidents("asaas")[0].id, "newer-incident");
  assert.equal(readIncidents("asaas", "updated")[0].id, "older-updated");
});
