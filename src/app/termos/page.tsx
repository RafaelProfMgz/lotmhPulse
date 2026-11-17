import Link from "next/link";
import InformationPage from "@/components/information-page";
import { pageMetadata } from "@/lib/seo";
import { operator } from "@/lib/public-pages";
export const metadata = pageMetadata(
  "Termos de uso",
  "Condições de uso do LotmhPulse: informações públicas de status, limites das observações, uso adequado e contato da LotmHub.",
  "/termos",
);
export default function TermsPage() {
  return (
    <InformationPage title="Termos de uso" dated>
      <h2>1. Serviço e responsável</h2>
      <p>
        O LotmhPulse é mantido pela <a href={operator.url}>{operator.name}</a> e
        oferece consulta pública de informações sobre serviços de tecnologia. A
        área pública não exige conta, assinatura ou pagamento.
      </p>
      <h2>2. Informações de status</h2>
      <p>
        Os dados vêm de fontes públicas dos provedores e de integrações. Podem
        apresentar atraso, estar incompletos ou refletir somente parte de um
        serviço. As observações têm validade limitada; “Sem dados” não equivale
        a “Operacional”.
      </p>
      <p>
        O histórico mostra as observações recebidas e não mede continuamente a
        disponibilidade. O LotmhPulse não oferece SLA nem garante a
        disponibilidade de serviços de terceiros. Para decisões operacionais,
        confirme as informações na fonte oficial e no seu próprio ambiente.
      </p>
      <h2>3. Uso adequado</h2>
      <p>
        Você pode consultar as páginas e assinar os feeds RSS para acompanhar os
        serviços. Não utilize o site para sobrecarregar a infraestrutura,
        prejudicar outras pessoas, tentar acessar a administração sem
        autorização ou inserir eventos falsos.
      </p>
      <p>
        Integrações de escrita exigem autorização e autenticação. O envio de um
        evento não concede acesso a outras partes do sistema.
      </p>
      <h2>4. Marcas, conteúdo e sites externos</h2>
      <p>
        As marcas e os conteúdos publicados pelos provedores pertencem aos seus
        respectivos titulares. Sua presença no painel não implica parceria,
        representação ou endosso. Os conteúdos próprios do LotmhPulse e os
        recursos de terceiros mantêm seus direitos e licenças aplicáveis.
      </p>
      <p>
        Links externos levam a serviços com termos e políticas próprios. A
        LotmHub não controla a operação desses serviços.
      </p>
      <h2>5. Disponibilidade e alterações</h2>
      <p>
        O painel pode passar por manutenção e ter seu catálogo ou
        funcionalidades alterados. Quando estes termos mudarem, a versão
        publicada nesta página terá sua data atualizada. Nenhuma disposição
        afasta direitos assegurados pela legislação aplicável.
      </p>
      <h2>6. Privacidade e contato</h2>
      <p>
        O uso de dados e preferências é descrito na{" "}
        <Link href="/privacidade">Política de Privacidade</Link>. Dúvidas e
        solicitações podem ser encaminhadas a{" "}
        <a href={`mailto:${operator.email}`}>{operator.email}</a>.
      </p>
      <p>
        Aplicam-se as leis brasileiras pertinentes, preservados os direitos e as
        garantias legalmente assegurados aos usuários.
      </p>
    </InformationPage>
  );
}
