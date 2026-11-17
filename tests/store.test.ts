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
