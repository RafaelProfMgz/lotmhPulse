import InformationPage from "@/components/information-page";
import { pageMetadata } from "@/lib/seo";
import { operator } from "@/lib/public-pages";
export const metadata = pageMetadata(
  "Política de Privacidade",
  "Como o LotmhPulse usa preferências locais, dados públicos de status e registros técnicos. Contato da LotmHub para solicitações sobre dados pessoais.",
  "/privacidade",
);
export default function PrivacyPage() {
  return (
    <InformationPage title="Política de Privacidade" dated>
      <h2>Responsável e contato</h2>
      <p>
        A <a href={operator.url}>{operator.name}</a> é responsável pelo
        LotmhPulse. Para informações ou solicitações relacionadas a dados
        pessoais, escreva para{" "}
        <a href={`mailto:${operator.email}`}>{operator.email}</a>.
      </p>
      <h2>Consulta sem cadastro</h2>
      <p>
        A área pública não pede nome, e-mail, senha ou criação de conta. A
        versão atual não inclui ferramentas de publicidade, análise de audiência
        ou rastreamento de visitantes. As fontes usadas pela interface são
        servidas pelo próprio site.
      </p>
      <h2>Preferências neste navegador</h2>
      <p>
        A escolha de tema é salva no armazenamento local do navegador, na chave{" "}
        <code>lotmhpulse-theme</code>. No painel administrativo, favoritos e a
        preferência de alertas usam <code>pulse-favorites</code> e{" "}
        <code>pulse-alerts</code>. Essas preferências não são enviadas ao
        servidor nem sincronizadas entre dispositivos.
      </p>
      <p>
        Os valores permanecem até você alterá-los ou limpar os dados do site nas
        configurações do navegador. A aplicação não cria cookies de publicidade
        ou de análise de audiência.
      </p>
      <h2>Dados de status e infraestrutura</h2>
      <p>
        O servidor guarda observações e incidentes dos provedores para exibir o
        estado e o histórico dos serviços. Esses registros não são vinculados à
        identidade de quem consulta o painel.
      </p>
      <p>
        A hospedagem e a infraestrutura de rede podem processar informações
        técnicas necessárias para entregar e proteger o serviço, como endereço
        IP, data e hora, recurso solicitado, navegador e registros de erro.
        Eventuais registros de diagnóstico são usados para operação, segurança e
        correção de falhas, pelo tempo necessário a essas finalidades e às
        obrigações legais aplicáveis. Informações sobre a infraestrutura e os
        prazos específicos podem ser solicitadas à LotmHub.
      </p>
      <h2>Contato e prestadores de serviço</h2>
      <p>
        Se você enviar uma mensagem à LotmHub, os dados que compartilhar serão
        usados para responder e acompanhar sua solicitação. O tratamento
        necessário para operar o serviço, proteger a infraestrutura, atender
        solicitações e cumprir deveres legais observa as bases e condições
        aplicáveis da legislação de proteção de dados.
      </p>
      <p>
        Prestadores de hospedagem, infraestrutura ou comunicação podem processar
        os dados necessários a essas atividades. O LotmhPulse não vende dados de
        visitantes. As consultas às APIs de status são feitas pelo servidor; a
        aplicação não encaminha o endereço IP do visitante aos provedores nessas
        consultas.
      </p>
      <h2>Links e serviços externos</h2>
      <p>
        Ao abrir a página de um provedor ou outro site externo, você passa a
        usar um serviço com política de privacidade própria. O leitor de RSS
        escolhido por você também pode manter suas próprias informações de
        assinatura e acesso.
      </p>
      <h2>Seus direitos</h2>
      <p>
        Quando houver tratamento de dados pessoais, você pode solicitar
        informações, confirmação, acesso, correção e, nos casos aplicáveis,
        anonimização, bloqueio, eliminação, portabilidade ou revisão, além de
        exercer outros direitos previstos na LGPD. Também pode obter informações
        sobre compartilhamento e sobre consentimento, quando essa for a base do
        tratamento.
      </p>
      <p>
        Envie a solicitação a{" "}
        <a href={`mailto:${operator.email}`}>{operator.email}</a>. A LotmHub
        poderá pedir as informações necessárias para confirmar a identidade e
        atender ao pedido, observadas as obrigações legais. A{" "}
        <a href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares">
          ANPD explica os direitos dos titulares
        </a>{" "}
        em seu site oficial.
      </p>
      <h2>Alterações</h2>
      <p>
        Esta política descreve a versão atual do LotmhPulse. Mudanças relevantes
        na coleta de dados ou nas funcionalidades devem ser refletidas nesta
        página, com atualização da data indicada no início.
      </p>
    </InformationPage>
  );
}
