import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { services } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { cachedServiceData } from "@/lib/public-data";
import StructuredData from "@/components/structured-data";
import PublicStatus from "@/components/public-status";
type Props = { params: Promise<{ service: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service: id } = await params;
  const service = services.find((item) => item.id === id);
  if (!service)
    return {
      title: "Serviço não encontrado",
      robots: { index: false, follow: false },
    };
  return pageMetadata(
    `${service.name}: status e incidentes`,
    `Consulte o status de ${service.name}, os componentes e as últimas atualizações de incidentes.`,
    `/status/${service.id}`,
    service.id,
  );
}
export default async function ServiceStatusPage({ params }: Props) {
  const { service: id } = await params;
  const service = services.find((item) => item.id === id);
  if (!service) notFound();
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              name: `${service.name} Status`,
              url: absoluteUrl(`/status/${service.id}`),
              inLanguage: "pt-BR",
              isBasedOn: service.url,
              about: { "@type": "Thing", name: service.name },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Serviços",
                  item: absoluteUrl("/"),
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: service.name,
                  item: absoluteUrl(`/status/${service.id}`),
                },
              ],
            },
          ],
        }}
      />
      <PublicStatus
        key={service.id}
        service={service}
        initialData={cachedServiceData(service.id)}
      />
    </>
  );
}
