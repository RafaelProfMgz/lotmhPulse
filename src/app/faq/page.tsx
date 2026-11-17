import Link from "next/link";
import { ChevronDown } from "lucide-react";
import InformationPage from "@/components/information-page";
import StructuredData from "@/components/structured-data";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { faq } from "@/lib/faq";
export const metadata = pageMetadata(
  "Perguntas frequentes",
  "Entenda os status, atualizações, histórico, RSS e preferências de tema do LotmhPulse. Respostas sobre o funcionamento do painel público.",
  "/faq",
);
export default function FaqPage() {
  return (
    <InformationPage title="Perguntas frequentes">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          url: absoluteUrl("/faq"),
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
      <div className="ps-faq-list">
        {faq.map((item) => (
          <details key={item.question}>
            <summary>
              <h2>{item.question}</h2>
              <ChevronDown size={17} aria-hidden="true" />
            </summary>
            <div>
              <p>{item.answer}</p>
              {"href" in item && <Link href={item.href}>{item.linkLabel}</Link>}
            </div>
          </details>
        ))}
      </div>
    </InformationPage>
  );
}
