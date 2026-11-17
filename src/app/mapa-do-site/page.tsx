import Link from "next/link";
import { ArrowLeft, Rss } from "lucide-react";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import { publicPages } from "@/lib/public-pages";
import { services } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Mapa do site",
  "Todas as páginas públicas de status do LotmhPulse e o feed RSS de incidentes.",
  "/mapa-do-site",
);
export default function SiteMapPage() {
  return (
    <div className="ps-page">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="ps-main ps-site-map">
        <Link className="ps-back" href="/">
          <ArrowLeft size={15} aria-hidden="true" />
          Todos os serviços
        </Link>
        <h1>Mapa do site</h1>
        <ul>
          {publicPages.map((page) => (
            <li key={page.path}>
              <Link href={page.path}>{page.title}</Link>
              <span>{page.description}</span>
            </li>
          ))}
          {services.map((service) => (
            <li key={service.id}>
              <Link href={`/status/${service.id}`}>{service.name}</Link>
              <span>{service.description}</span>
            </li>
          ))}
        </ul>
        <a href="/feed.xml" className="ps-back">
          <Rss size={15} aria-hidden="true" />
          RSS de incidentes
        </a>
      </main>
      <PublicFooter />
    </div>
  );
}
