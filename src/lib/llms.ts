import { publicPages, operator } from "./public-pages.ts";
import { services, statusLabels } from "./services.ts";
import { site, absoluteUrl } from "./site.ts";
export function llmsText(full = false) {
  const links = services
    .map(
      (service) =>
        `- [${service.name}](${absoluteUrl(`/status/${service.id}`)}): ${service.description}.`,
    )
    .join("\n");
  const brief = `# ${site.name}\n\n> Painel público e independente de status de serviços de tecnologia, em português, sem login.\n\n## Conteúdo\n\n- [Lista de serviços](${absoluteUrl("/")}): escolha um serviço para consultar seus detalhes.\n- [Documentação completa](${absoluteUrl("/llms-full.txt")}): catálogo, fontes e interpretação dos dados.\n- [Mapa do site](${absoluteUrl("/mapa-do-site")}): índice das páginas públicas.\n- [Sitemap XML](${absoluteUrl("/sitemap.xml")}): páginas indexáveis.\n- [RSS de incidentes](${absoluteUrl("/feed.xml")}): atualizações recebidas pelo LotmhPulse.\n\n## Informações do site\n\n${publicPages.map((page) => `- [${page.title}](${absoluteUrl(page.path)}): ${page.description}`).join("\n")}\n\nResponsável: ${operator.name} (${operator.url}). Contato: ${operator.email}.\n\n## Serviços\n\n${links}\n\n## Dados atuais\n\nOs estados atuais não estão neste documento estático. Consulte GET ${absoluteUrl("/api/status")} ou GET ${absoluteUrl("/api/status?service=github")} para um serviço. Verifique updatedAt e fetchedAt. O campo demo nunca deve ser interpretado como dado real.\n`;
  if (!full) return brief;
  return `${brief}\n## Interpretação\n\n${Object.entries(statusLabels)
    .map(([key, label]) => `- ${key}: ${label}.`)
    .join(
      "\n",
    )}\n\nA observação expira após 15 minutos sem atualização. Sem dados não significa operacional. Barras representam o pior estado observado em cada dia UTC; cinza significa ausência de observações. Não há medição contínua de SLA ou uptime.\n\nA interface consulta a API a cada minuto enquanto aberta. Não há um agendador de coleta em segundo plano. Eventos recebidos podem atualizar o estado com a página fechada.\n\n## Fontes oficiais e integrações\n\n${services.map((service) => `### ${service.name}\n\n- Página pública: ${absoluteUrl(`/status/${service.id}`)}\n- Fonte oficial: ${service.url}\n- Coleta: ${service.api ? `API pública de status (${service.api}). O histórico recente é consultado a cada 15 minutos quando o painel é acessado.` : "Integração pendente. A página oficial fica disponível; não inferir disponibilidade a partir da falta de eventos."}\n`).join("\n")}\n## Incidentes e RSS\n\nOs incidentes de fontes oficiais preservam horários e etapas fornecidos pelo provedor. Eventos normalizados de webhook usam horário de recebimento. RSS: ${absoluteUrl("/feed.xml")}. Para um serviço: ${absoluteUrl("/feed.xml?service=github")}. O feed reflete eventos já recebidos, não o histórico integral de todos os provedores.\n\n## Escopo\n\nO LotmhPulse não é uma página oficial dos provedores e não substitui as fontes originais. A área pública é somente de consulta e não exige conta. A administração e os endpoints de escrita não fazem parte da navegação pública. Nenhuma chave ou credencial é publicada nestes arquivos.\n`;
}
