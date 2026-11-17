import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import { policyUpdated } from "@/lib/public-pages";
export default function InformationPage({
  title,
  children,
  dated = false,
}: {
  title: string;
  children: ReactNode;
  dated?: boolean;
}) {
  return (
    <div className="ps-page">
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="ps-main ps-content-page">
        <Link href="/" className="ps-back">
          <ArrowLeft size={14} aria-hidden="true" />
          Todos os serviços
        </Link>
        <article>
          <h1>{title}</h1>
          {dated && (
            <p className="ps-policy-date">
              Atualizado em{" "}
              <time dateTime={policyUpdated}>17 de novembro de 2026</time>.
            </p>
          )}
          {children}
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}
