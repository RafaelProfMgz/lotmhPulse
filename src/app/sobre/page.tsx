import Link from "next/link";
import InformationPage from "@/components/information-page";
import StructuredData from "@/components/structured-data";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { operator } from "@/lib/public-pages";
export const metadata = pageMetadata(
  "Sobre",
  "Conheça o LotmhPulse, painel público de status mantido pela LotmHub, com componentes, histórico e incidentes dos serviços de tecnologia.",
  "/sobre",
);
export default function AboutPage() {
  return (
    <InformationPage title="Sobre o LotmhPulse">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "Sobre o LotmhPulse",
          url: absoluteUrl("/sobre"),
          about: {
            "@type": "WebSite",
            name: "LotmhPulse",
            url: absoluteUrl("/"),
          },
          publisher: {
            "@type": "Organization",
            name: operator.name,
            url: operator.url,
            email: operator.email,
          },
        }}
      />
      <p>
        O LotmhPulse reúne informações de status de serviços de tecnologia para
        desenvolvedores e pessoas que acompanham a área. Você entra, escolhe um
        serviço e consulta os detalhes. Não precisa criar conta.
      </p>
      <h2>O que você encontra</h2>
      <ul>
        <li>Status atual e componentes dos serviços.</li>
        <li>
          Incidentes e suas atualizações, com os horários informados pelos
          provedores.
        </li>
        <li>Histórico das observações recebidas pelo LotmhPulse.</li>
        <li>RSS para acompanhar incidentes no seu leitor de feeds.</li>
      </ul>
      <h2>De onde vêm os dados</h2>
      <p>
        Usamos páginas e APIs públicas dos provedores, além de eventos recebidos
        por integrações. As páginas oficiais ficam disponíveis em cada serviço.
        O LotmhPulse é independente e não representa GitHub, Google, Microsoft
        ou os demais provedores.
      </p>
      <p>
        A ausência de dados não confirma que um serviço está funcionando. Quando
        uma observação perde a validade ou a integração ainda não está
        disponível, mostramos “Sem dados”.
      </p>
      <h2>Quem mantém</h2>
      <p>
        O projeto é mantido pela <a href={operator.url}>{operator.name}</a>.
        Para dúvidas, correções ou sugestões, escreva para{" "}
        <a href={`mailto:${operator.email}`}>{operator.email}</a>.
      </p>
      <p>
        Saiba mais na <Link href="/faq">FAQ</Link>, nos{" "}
        <Link href="/termos">Termos de uso</Link> e na{" "}
        <Link href="/privacidade">Política de Privacidade</Link>.
      </p>
    </InformationPage>
  );
}
