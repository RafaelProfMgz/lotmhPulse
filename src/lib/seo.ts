import type { Metadata } from "next";
import { absoluteUrl, site } from "./site.ts";
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  serviceId?: string,
): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: {
        "application/rss+xml": [
          {
            url: absoluteUrl(
              `/feed.xml${serviceId ? `?service=${serviceId}` : ""}`,
            ),
            title: serviceId ? `${title} — RSS` : "Incidentes — LotmhPulse",
          },
        ],
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale: "pt_BR",
      type: "website",
      images: [
        {
          url: absoluteUrl("/opengraph-image"),
          width: 1200,
          height: 630,
          alt: "LotmhPulse — Status dos serviços",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl("/opengraph-image")],
    },
  };
}
export function structuredJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
