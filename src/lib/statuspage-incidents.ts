import type {
  Incident,
  IncidentDetails,
  IncidentUpdate,
  Status,
} from "./services.ts";

function date(value: unknown): string | undefined {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
    ? new Date(value).toISOString()
    : undefined;
}
export function normalizeIncident(
  value: unknown,
  service: string,
): {
  incident: Omit<Incident, "createdAt" | "updatedAt">;
  details: IncidentDetails;
} | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (
    typeof item.id !== "string" ||
    typeof item.name !== "string" ||
    typeof item.status !== "string"
  )
    return null;
  const updates: IncidentUpdate[] = [];
  for (const raw of Array.isArray(item.incident_updates)
    ? item.incident_updates
    : []) {
    if (!raw || typeof raw !== "object") continue;
    const update = raw as Record<string, unknown>;
    const at = date(update.display_at) || date(update.created_at);
    if (typeof update.id === "string" && typeof update.body === "string" && at)
      updates.push({
        id: update.id,
        stage: typeof update.status === "string" ? update.status : "update",
        message: update.body
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<\/?(?:p|div|strong|em|b|i)(?:\s[^>]*)?>/gi, ""),
        at,
      });
  }
  updates.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const status: Status = ["resolved", "postmortem", "completed"].includes(
    item.status,
  )
    ? "operational"
    : ["scheduled", "in_progress", "verifying"].includes(item.status)
      ? "maintenance"
      : ["major", "critical"].includes(String(item.impact))
        ? "outage"
        : "degraded";
  return {
    incident: {
      id: `statuspage:${item.id}`,
      service,
      title: item.name,
      message: updates[0]?.message || "Acompanhe a página oficial do serviço.",
      status,
    },
    details: {
      updates,
      sourceCreatedAt: date(item.started_at) || date(item.created_at),
      sourceUpdatedAt: date(item.updated_at) || updates[0]?.at,
    },
  };
}
