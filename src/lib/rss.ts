import { services, type Incident } from "./services.ts";
import { absoluteUrl, site } from "./site.ts";
export function xmlEscape(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
export function buildRss(incidents: Incident[], serviceId?: string) {
  const selected = serviceId
    ? services.find((s) => s.id === serviceId)
    : undefined;
  const valid = incidents.filter(
    (incident) =>
      services.some((service) => service.id === incident.service) &&
      (!serviceId || incident.service === serviceId),
  );
  const items = valid
    .map((incident) => {
      const service = services.find(
        (service) => service.id === incident.service,
      )!;
      const updatedAt = incident.sourceUpdatedAt || incident.updatedAt;
      const url = absoluteUrl(
        `/status/${service.id}#incident-${encodeURIComponent(incident.id)}`,
      );
      return `<item><title>${xmlEscape(`${service.name} — ${incident.title}`)}</title><link>${xmlEscape(url)}</link><guid isPermaLink="false">${xmlEscape(`${service.id}:${incident.id}:${updatedAt}`)}</guid><description>${xmlEscape(incident.message)}</description><pubDate>${new Date(updatedAt).toUTCString()}</pubDate><category>${xmlEscape(incident.status)}</category></item>`;
    })
    .join("");
  const feedUrl = absoluteUrl(
    `/feed.xml${serviceId ? `?service=${serviceId}` : ""}`,
  );
  const latest = valid
    .map((i) => Date.parse(i.sourceUpdatedAt || i.updatedAt))
    .filter(Number.isFinite);
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xmlEscape(selected ? `${selected.name} — ${site.name}` : site.name)}</title><link>${xmlEscape(absoluteUrl(selected ? `/status/${selected.id}` : "/"))}</link><description>Incidentes e atualizações recebidos pelo LotmhPulse.</description><language>pt-BR</language><ttl>5</ttl><atom:link href="${xmlEscape(feedUrl)}" rel="self" type="application/rss+xml"/>${latest.length ? `<lastBuildDate>${new Date(Math.max(...latest)).toUTCString()}</lastBuildDate>` : ""}${items}</channel></rss>`;
}
