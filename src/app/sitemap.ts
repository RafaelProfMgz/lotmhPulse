import type { MetadataRoute } from "next";
import { publicPages, policyUpdated } from "@/lib/public-pages";
import { services } from "@/lib/services";
import { absoluteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    {
      url: absoluteUrl("/mapa-do-site"),
      changeFrequency: "weekly",
      priority: 0.3,
    },
    ...publicPages.map((page) => ({
      url: absoluteUrl(page.path),
      lastModified: policyUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...services.map((service) => ({
      url: absoluteUrl(`/status/${service.id}`),
      changeFrequency: "hourly" as const,
      priority: 0.8,
    })),
  ];
}
