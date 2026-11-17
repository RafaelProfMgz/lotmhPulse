import PublicStatus from "@/components/public-status";
import { pageMetadata } from "@/lib/seo";
import { site, absoluteUrl } from "@/lib/site";
import { services } from "@/lib/services";
import StructuredData from "@/components/structured-data";
export const metadata = pageMetadata(
  "Status dos serviços",
  site.description,
  "/",
);
export default function HomePage() {
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": absoluteUrl("/#website"),
              name: site.name,
              url: absoluteUrl("/"),
              inLanguage: "pt-BR",
              description: site.description,
            },
            {
              "@type": "CollectionPage",
              name: "Status dos serviços",
              url: absoluteUrl("/"),
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: services.length,
                itemListElement: services.map((service, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: service.name,
                  url: absoluteUrl(`/status/${service.id}`),
                })),
              },
            },
          ],
        }}
      />
      <PublicStatus />
    </>
  );
}
