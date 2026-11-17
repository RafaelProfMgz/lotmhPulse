import { services, type DashboardData } from "@/lib/services";
import { readSnapshots, readIncidents } from "@/lib/store";
/** First paint uses persisted observations; external providers are refreshed by the client API. */
export function cachedServiceData(serviceId: string): DashboardData {
  const now = Date.now();
  const snapshot = readSnapshots(serviceId)[0];
  return {
    snapshots: [
      snapshot
        ? {
            ...snapshot,
            status:
              snapshot.updatedAt &&
              now - Date.parse(snapshot.updatedAt) <= 900000
                ? snapshot.status
                : "unknown",
          }
        : {
            service: serviceId,
            status: "unknown",
            updatedAt: null,
            source: "none",
            history: [],
          },
    ],
    incidents: readIncidents(serviceId).filter((incident) =>
      services.some((service) => service.id === incident.service),
    ),
    fetchedAt: new Date(now).toISOString(),
  };
}
