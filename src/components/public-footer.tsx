import Link from "next/link";
import { Activity, Rss, Network } from "lucide-react";
import { publicPages, operator } from "@/lib/public-pages";
export default function PublicFooter({
  serviceId,
  serviceName,
}: {
  serviceId?: string;
  serviceName?: string;
}) {
  return (
    <footer className="ps-footer">
      <Link href="/" className="ps-footer-brand">
        <Activity size={15} aria-hidden="true" />
        LotmhPulse.
      </Link>
      <nav className="ps-footer-pages" aria-label="Informações do site">
        {publicPages.map((page) => (
          <Link href={page.path} key={page.path}>
            {page.title}
          </Link>
        ))}
      </nav>
      <nav className="ps-footer-links" aria-label="Recursos">
        <a
          href={serviceId ? `/feed.xml?service=${serviceId}` : "/feed.xml"}
          aria-label={
            serviceName ? `RSS de ${serviceName}` : "RSS de incidentes"
          }
          title="RSS"
        >
          <Rss size={17} aria-hidden="true" />
        </a>
        <Link
          href="/mapa-do-site"
          aria-label="Mapa do site"
          title="Mapa do site"
        >
          <Network size={17} aria-hidden="true" />
        </Link>
      </nav>
      <span className="ps-footer-about">
        Mantido por <a href={operator.url}>{operator.name}</a>. Independente dos
        provedores.
      </span>
    </footer>
  );
}
