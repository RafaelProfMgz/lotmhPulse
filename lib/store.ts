import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Incident, Snapshot, Status, ServiceComponent } from "./services";
let db: DatabaseSync;
function database() {
  if (db) return db;
  const directory = process.env.PULSE_DATA_DIR || join(process.cwd(), ".data");
  mkdirSync(directory, { recursive: true });
  db = new DatabaseSync(join(directory, "pulse.sqlite"));
  db.exec(
    `PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS snapshots (service TEXT PRIMARY KEY,status TEXT NOT NULL,updatedAt TEXT NOT NULL,source TEXT NOT NULL); CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY, service TEXT NOT NULL,status TEXT NOT NULL,at TEXT NOT NULL); CREATE TABLE IF NOT EXISTS incidents (id TEXT NOT NULL,service TEXT NOT NULL,title TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL,createdAt TEXT NOT NULL,updatedAt TEXT NOT NULL,PRIMARY KEY(service,id)); CREATE TABLE IF NOT EXISTS components (service TEXT PRIMARY KEY, payload TEXT NOT NULL); CREATE INDEX IF NOT EXISTS history_service_at ON history(service,at);`,
  );
  return db;
}
export function recordSnapshot(
  service: string,
  status: Status,
  source: Snapshot["source"],
) {
  const d = database();
  const now = new Date().toISOString();
  d.prepare(
    "INSERT INTO snapshots VALUES (?,?,?,?) ON CONFLICT(service) DO UPDATE SET status=excluded.status, updatedAt=excluded.updatedAt, source=excluded.source",
  ).run(service, status, now, source);
  const latest = d
    .prepare(
      "SELECT at,status FROM history WHERE service=? ORDER BY id DESC LIMIT 1",
    )
    .get(service) as { at: string; status: Status } | undefined;
  if (
    !latest ||
    latest.status !== status ||
    Date.now() - Date.parse(latest.at) > 3600000
  )
    d.prepare("INSERT INTO history(service,status,at) VALUES (?,?,?)").run(
      service,
      status,
      now,
    );
}
export function recordIncident(
  incident: Omit<Incident, "createdAt" | "updatedAt">,
) {
  const previous = database()
    .prepare("SELECT * FROM incidents WHERE service=? AND id=?")
    .get(incident.service, incident.id) as unknown as Incident | undefined;
  if (
    previous &&
    previous.title === incident.title &&
    previous.message === incident.message &&
    previous.status === incident.status
  )
    return;
  const now = new Date().toISOString();
  database()
    .prepare(
      "INSERT INTO incidents VALUES (?,?,?,?,?,?,?) ON CONFLICT(service,id) DO UPDATE SET title=excluded.title,message=excluded.message,status=excluded.status,updatedAt=excluded.updatedAt",
    )
    .run(
      incident.id,
      incident.service,
      incident.title,
      incident.message,
      incident.status,
      now,
      now,
    );
}
export function readSnapshots(): Snapshot[] {
  return (
    database().prepare("SELECT * FROM snapshots").all() as unknown as Omit<
      Snapshot,
      "history"
    >[]
  ).map((s) => ({
    ...s,
    components: JSON.parse(
      (
        database()
          .prepare("SELECT payload FROM components WHERE service=?")
          .get(s.service) as { payload: string } | undefined
      )?.payload || "[]",
    ) as ServiceComponent[],
    history: database()
      .prepare(
        "SELECT status,at FROM history WHERE service=? AND at >= datetime('now','-30 days') ORDER BY id",
      )
      .all(s.service) as unknown as Snapshot["history"],
  }));
}
export function readIncidents(): Incident[] {
  return database()
    .prepare("SELECT * FROM incidents ORDER BY updatedAt DESC LIMIT 100")
    .all() as unknown as Incident[];
}

export function recordComponents(
  service: string,
  components: ServiceComponent[],
) {
  database()
    .prepare(
      "INSERT INTO components VALUES (?,?) ON CONFLICT(service) DO UPDATE SET payload=excluded.payload",
    )
    .run(service, JSON.stringify(components));
}
