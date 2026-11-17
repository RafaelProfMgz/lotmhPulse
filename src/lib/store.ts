import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type {
  Incident,
  Snapshot,
  Status,
  ServiceComponent,
  IncidentDetails,
} from "./services";
let db: DatabaseSync;
function database() {
  if (db) return db;
  const directory = process.env.PULSE_DATA_DIR || join(process.cwd(), ".data");
  mkdirSync(directory, { recursive: true });
  db = new DatabaseSync(join(directory, "pulse.sqlite"));
  db.exec(
    `PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS snapshots (service TEXT PRIMARY KEY,status TEXT NOT NULL,updatedAt TEXT NOT NULL,source TEXT NOT NULL); CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY, service TEXT NOT NULL,status TEXT NOT NULL,at TEXT NOT NULL); CREATE TABLE IF NOT EXISTS incidents (id TEXT NOT NULL,service TEXT NOT NULL,title TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL,createdAt TEXT NOT NULL,updatedAt TEXT NOT NULL,PRIMARY KEY(service,id)); CREATE TABLE IF NOT EXISTS components (service TEXT PRIMARY KEY, payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS incident_details (service TEXT NOT NULL,id TEXT NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(service,id)); CREATE TABLE IF NOT EXISTS component_history (id INTEGER PRIMARY KEY,service TEXT NOT NULL,component TEXT NOT NULL,status TEXT NOT NULL,at TEXT NOT NULL); CREATE INDEX IF NOT EXISTS component_history_lookup ON component_history(service,component,id); CREATE INDEX IF NOT EXISTS history_service_at ON history(service,at);`,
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
export function readSnapshots(service?: string): Snapshot[] {
  return (
    (service
      ? database()
          .prepare("SELECT * FROM snapshots WHERE service=?")
          .all(service)
      : database().prepare("SELECT * FROM snapshots").all()) as unknown as Omit<
      Snapshot,
      "history"
    >[]
  ).map((s) => ({
    ...s,
    components: (
      JSON.parse(
        (
          database()
            .prepare("SELECT payload FROM components WHERE service=?")
            .get(s.service) as { payload: string } | undefined
        )?.payload || "[]",
      ) as ServiceComponent[]
    ).map((component) =>
      service
        ? {
            ...component,
            history: database()
              .prepare(
                "SELECT status,at FROM component_history WHERE service=? AND component=? AND at>=? ORDER BY id",
              )
              .all(
                s.service,
                component.id,
                new Date(Date.now() - 30 * 86400000).toISOString(),
              )
              .map((row) => ({ ...row })) as unknown as Snapshot["history"],
          }
        : component,
    ),
    history: database()
      .prepare(
        "SELECT status,at FROM history WHERE service=? AND at >= datetime('now','-30 days') ORDER BY id",
      )
      .all(s.service)
      .map((row) => ({ ...row })) as unknown as Snapshot["history"],
  }));
}
export function readIncidents(
  service?: string,
  ordering: "created" | "updated" = "created",
): Incident[] {
  const d = database();
  const base =
    "SELECT i.* FROM incidents i LEFT JOIN incident_details d ON i.service=d.service AND i.id=d.id";
  const order =
    ordering === "updated"
      ? " ORDER BY COALESCE(json_extract(d.payload,'$.sourceUpdatedAt'),i.updatedAt) DESC LIMIT 100"
      : " ORDER BY COALESCE(json_extract(d.payload,'$.sourceCreatedAt'),i.createdAt) DESC LIMIT 100";
  const rows = (service
    ? d.prepare(base + " WHERE i.service=?" + order).all(service)
    : d.prepare(base + order).all()) as unknown as Incident[];
  return rows.map((incident) => ({
    ...incident,
    ...JSON.parse(
      (
        d
          .prepare(
            "SELECT payload FROM incident_details WHERE service=? AND id=?",
          )
          .get(incident.service, incident.id) as { payload: string } | undefined
      )?.payload || "{}",
    ),
  }));
}

export function recordIncidentDetails(
  service: string,
  id: string,
  details: IncidentDetails,
) {
  database()
    .prepare(
      "INSERT INTO incident_details VALUES (?,?,?) ON CONFLICT(service,id) DO UPDATE SET payload=excluded.payload",
    )
    .run(service, id, JSON.stringify(details));
}

export function recordComponents(
  service: string,
  components: ServiceComponent[],
) {
  const d = database();
  const now = new Date().toISOString();
  const latest = d.prepare(
    "SELECT status,at FROM component_history WHERE service=? AND component=? ORDER BY id DESC LIMIT 1",
  );
  const insert = d.prepare(
    "INSERT INTO component_history(service,component,status,at) VALUES (?,?,?,?)",
  );
  d.exec("BEGIN");
  try {
    d.prepare(
      "INSERT INTO components VALUES (?,?) ON CONFLICT(service) DO UPDATE SET payload=excluded.payload",
    ).run(service, JSON.stringify(components));
    for (const component of components) {
      const previous = latest.get(service, component.id) as
        { status: Status; at: string } | undefined;
      if (
        !previous ||
        previous.status !== component.status ||
        Date.now() - Date.parse(previous.at) > 3600000
      )
        insert.run(service, component.id, component.status, now);
    }
    d.exec("COMMIT");
  } catch (error) {
    d.exec("ROLLBACK");
    throw error;
  }
}

export function readSnapshotSummaries(): Snapshot[] {
  return (
    database().prepare("SELECT * FROM snapshots").all() as unknown as Snapshot[]
  ).map((snapshot) => ({ ...snapshot, history: [] }));
}
