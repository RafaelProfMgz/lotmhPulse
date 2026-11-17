import type { Snapshot, Status } from "./services.ts";
const severity: Record<Status, number> = {
  unknown: 0,
  operational: 1,
  maintenance: 2,
  degraded: 3,
  outage: 4,
};
export function dailyHistory(
  history: Snapshot["history"],
  now: Date,
  days = 30,
) {
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const buckets = new Map<string, { status: Status; count: number }>();
  for (const item of history) {
    if (!Number.isFinite(Date.parse(item.at))) continue;
    const key = new Date(item.at).toISOString().slice(0, 10);
    const previous = buckets.get(key);
    buckets.set(key, {
      status:
        !previous || severity[item.status] > severity[previous.status]
          ? item.status
          : previous.status,
      count: (previous?.count || 0) + 1,
    });
  }
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(today - (days - 1 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    return {
      date,
      status: buckets.get(date)?.status || ("unknown" as Status),
      count: buckets.get(date)?.count || 0,
    };
  });
}
