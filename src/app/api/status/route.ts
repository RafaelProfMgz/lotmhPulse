import { normalizeIncident } from "@/lib/statuspage-incidents";
import {
  services,
  type Status,
  type DashboardData,
  type ServiceComponent,
} from "@/lib/services";
import {
  readIncidents,
  readSnapshots,
  readSnapshotSummaries,
  recordSnapshot,
  recordIncident,
  recordComponents,
  recordIncidentDetails,
} from "@/lib/store";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
let refreshing: Promise<void> | undefined;
let refreshedAt = 0;
const historyFetchedAt = new Map<string, number>();
const mapStatus = (value: string): Status =>
  (
    ({
      none: "operational",
      minor: "degraded",
      major: "outage",
      critical: "outage",
      maintenance: "maintenance",
    }) as Record<string, Status>
  )[value] || "unknown";
async function refresh() {
  const current = readSnapshots();
  const previousIncidents = readIncidents();
  await Promise.allSettled(
    services
      .filter((s) => s.api)
      .map(async (service) => {
        const stored = current.find((s) => s.service === service.id);
        // Preserve webhook observations for 15 minutes, then refresh from provider.
        if (
          stored?.source === "webhook" &&
          Date.now() - Date.parse(stored.updatedAt!) < 900000
        )
          return;
        try {
          const response = await fetch(service.api!, {
            signal: AbortSignal.timeout(6000),
            cache: "no-store",
          });
          if (!response.ok) throw new Error("Provider unavailable");
          const data = await response.json();
          if (typeof data.status?.indicator !== "string")
            throw new Error("Unexpected provider payload");
          recordSnapshot(
            service.id,
            mapStatus(data.status.indicator),
            "statuspage",
          );
          if (Array.isArray(data.components)) {
            const states: Record<string, Status> = {
              operational: "operational",
              degraded_performance: "degraded",
              partial_outage: "degraded",
              major_outage: "outage",
              under_maintenance: "maintenance",
            };
            const components: ServiceComponent[] = data.components
              .filter(
                (component: { id?: unknown; name?: unknown }) =>
                  typeof component.id === "string" &&
                  typeof component.name === "string",
              )
              .map(
                (component: {
                  id: string;
                  name: string;
                  status: string;
                  group?: boolean;
                  group_id?: string | null;
                  position?: number;
                }) => ({
                  id: component.id,
                  name: component.name,
                  status: states[component.status] || "unknown",
                  group: component.group === true,
                  groupId: component.group_id || null,
                  position:
                    typeof component.position === "number"
                      ? component.position
                      : 0,
                  updatedAt: new Date().toISOString(),
                }),
              );
            recordComponents(service.id, components);
          }
          let recent: unknown[] = [];
          if (Date.now() - (historyFetchedAt.get(service.id) || 0) > 900000) {
            try {
              const historyResponse = await fetch(
                service.api!.replace("/summary.json", "/incidents.json"),
                { signal: AbortSignal.timeout(6000), cache: "no-store" },
              );
              if (historyResponse.ok) {
                const historyData = await historyResponse.json();
                if (Array.isArray(historyData.incidents)) {
                  recent = historyData.incidents;
                  historyFetchedAt.set(service.id, Date.now());
                }
              }
            } catch {
              /* A history feed failure does not invalidate the current status. */
            }
          }
          // The current summary wins over any older copy from the history feed.
          for (const item of [...recent, ...(data.incidents || [])]) {
            const normalized = normalizeIncident(item, service.id);
            if (!normalized) continue;
            recordIncident(normalized.incident);
            recordIncidentDetails(
              service.id,
              normalized.incident.id,
              normalized.details,
            );
          }
          const activeIds = new Set(
            (data.incidents || []).map(
              (incident: { id: string }) => `statuspage:${incident.id}`,
            ),
          );
          for (const previous of previousIncidents.filter(
            (i) =>
              i.service === service.id &&
              i.id.startsWith("statuspage:") &&
              i.status !== "operational" &&
              !activeIds.has(i.id),
          )) {
            recordIncident({
              ...previous,
              status: "operational",
              message:
                "O incidente deixou de constar no feed de incidentes ativos do provedor.",
            });
          }
        } catch {
          if (!stored) recordSnapshot(service.id, "unknown", "none");
        }
      }),
  );
  refreshedAt = Date.now();
}
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const serviceId = params.get("service") || undefined;
  const directory = params.get("view") === "directory" && !serviceId;
  if (serviceId && !services.some((service) => service.id === serviceId))
    return Response.json({ error: "Serviço não encontrado." }, { status: 404 });
  if (Date.now() - refreshedAt > 60000) {
    refreshing ??= refresh().finally(() => {
      refreshing = undefined;
    });
    await refreshing;
  }
  const stored = directory ? readSnapshotSummaries() : readSnapshots(serviceId);
  const snapshots = services
    .filter((service) => !serviceId || service.id === serviceId)
    .map((service) => {
      const s = stored.find((item) => item.service === service.id);
      if (!s)
        return {
          service: service.id,
          status: "unknown" as Status,
          updatedAt: null,
          source: "none" as const,
          history: [],
        };
      return {
        ...s,
        status:
          s.updatedAt && Date.now() - Date.parse(s.updatedAt) > 900000
            ? ("unknown" as Status)
            : s.status,
      };
    });
  return Response.json(
    {
      snapshots,
      incidents: directory
        ? []
        : readIncidents(serviceId).filter((incident) =>
            services.some((service) => service.id === incident.service),
          ),
      fetchedAt: new Date().toISOString(),
    } satisfies DashboardData,
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}
