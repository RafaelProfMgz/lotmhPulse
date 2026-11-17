import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { services } from "@/lib/services";
import PublicStatus from "@/components/public-status";
type Props = { params: Promise<{ service: string }> };
export function generateStaticParams() {
  return services.map((service) => ({ service: service.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service: id } = await params;
  const service = services.find((item) => item.id === id);
  return {
    title: service
      ? `${service.name} Status — LotmhPulse`
      : "Serviço não encontrado — LotmhPulse",
    description: service
      ? `Consulte o status de ${service.name}, os componentes e as últimas atualizações de incidentes.`
      : undefined,
  };
}
export default async function ServiceStatusPage({ params }: Props) {
  const { service: id } = await params;
  const service = services.find((item) => item.id === id);
  if (!service) notFound();
  return <PublicStatus service={service} />;
}
