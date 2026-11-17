import { services } from "@/lib/services";
import { readIncidents } from "@/lib/store";
import { buildRss } from "@/lib/rss";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function GET(request: Request) {
  const serviceId =
    new URL(request.url).searchParams.get("service") || undefined;
  if (serviceId && !services.some((service) => service.id === serviceId))
    return Response.json({ error: "Serviço não encontrado." }, { status: 404 });
  return new Response(
    buildRss(readIncidents(serviceId, "updated"), serviceId),
    {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control":
          "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
