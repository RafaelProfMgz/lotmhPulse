# LotmhPulse

Painel de status para devs e curiosos, construído com Next.js App Router, React e TypeScript. Área pública em português, sem login: diretório de serviços e páginas individuais de status. Painel administrativo separado, histórico de incidentes e webhooks autenticados.

## Rodar

Requer Node.js 24+ (SQLite nativo).

```sh
npm install
cp .env.example .env.local
# Preencha WEBHOOK_SECRET com um segredo forte (openssl rand -hex 32).
npm run dev
```

Abra http://localhost:3000. A área pública permite escolher um serviço e consultar sua página de detalhes, sem conta, cadastro ou configurações.

- `/`: lista pública de serviços, com busca e status atual.
- `/status/github`, `/status/vercel`, `/status/[serviço]`: páginas públicas individuais com status agregado, componentes oficiais quando disponíveis, histórico diário por componente, busca por produto/região, filtro de incidentes e linha do tempo das atualizações.
- `/admin`: painel anterior com filtros, favoritos, demonstração e documentação dos webhooks. Não aparece na navegação pública. A rota exige autenticação HTTP Basic com `ADMIN_USERNAME` e `ADMIN_PASSWORD`, configurados no servidor. Sem essas variáveis, o acesso administrativo fica bloqueado. Essa autenticação existe somente em `/admin`: visitantes de `/` e `/status/*` nunca precisam entrar. Use HTTPS em produção. Os endpoints de escrita permanecem protegidos pelo Bearer token do servidor.

O site começa consultando as páginas oficiais. No admin, a opção “Explorar demonstração” permite visualizar dados fictícios, sempre identificados na interface. Favoritos e a preferência de alertas no painel são salvos neste navegador. Não são enviados e-mails ou notificações em segundo plano.

## Aparência

A interface usa JetBrainsMonoNL Nerd Font, a mesma família configurada no Codex deste workspace. Os arquivos WOFF2 são servidos pelo próprio Next.js, com pesos 400, 500, 600 e 700 e os glifos Nerd Fonts preservados. Os textos usam arquivos compactos; o arquivo de símbolos só é carregado se um ícone da fonte for utilizado. A licença está em `src/app/fonts/OFL.txt`.

O seletor no cabeçalho oferece Claro, Escuro e Sistema. A escolha fica salva neste navegador e é compartilhada entre a lista, as páginas dos serviços e o admin. Sistema é o padrão e acompanha automaticamente mudanças no tema do dispositivo.

## Receber eventos

Lista de endpoints, APIs de consulta e contrato: [Webhooks e APIs](.docs/webhooks.md).

```sh
curl -X POST http://localhost:3000/api/webhooks/github \
  -H 'Authorization: Bearer SEU_WEBHOOK_SECRET' \
  -H 'Content-Type: application/json' \
  -d '{"id":"incident-001","status":"degraded","title":"Atraso nos workflows","message":"Investigando o incidente."}'
```

Campos obrigatórios: `id`, `status`, `title`, `message`. Status aceitos: `operational`, `degraded`, `outage`, `maintenance`. O mesmo `id` dentro de um serviço atualiza o incidente existente. Envie `operational` com o mesmo id para resolver o incidente. `status` representa o estado agregado do serviço; seu adaptador deve considerar outros incidentes ainda ativos. O horário de recebimento é registrado pelo servidor. Todas as alterações de estado ficam no histórico.

O endpoint usa um **formato próprio**. Payloads nativos de Statuspage, AWS EventBridge, Azure Service Health e outros devem passar por um adaptador que normalize o evento e inclua o Bearer token; não basta cadastrar a URL diretamente quando o provedor usa outro contrato. Use HTTPS em produção. O segredo nunca é exposto ao navegador.

## Fontes e histórico

O escopo dos serviços está em `.docs/list.md`. O catálogo técnico fica em `src/lib/services.ts` e deve acompanhar essa lista, agrupando links do mesmo provedor em um único serviço. Serviços com `api` tentam ler `/api/v2/summary.json`. OpenRouter, Google Cloud, Microsoft 365, Xbox, HostGator, Meta e Google AI Studio aguardam integração por webhook; os links das páginas oficiais ficam disponíveis. Falhas de rede nunca são traduzidas em “Operacional”. A última observação perde validade após 15 minutos. Eventos de webhook têm prioridade por 15 minutos sobre consultas oficiais.

`GET /api/status` consulta as fontes no máximo uma vez por minuto por processo. A interface atualiza a cada minuto enquanto aberta; não há agendador em segundo plano. Consultas registram no máximo uma amostra por hora, além de mudanças de estado, tanto para o serviço quanto para cada componente. As páginas de detalhes usam `GET /api/status?service=github` para receber somente o serviço escolhido e seu histórico de componentes. No admin, as barras mostram as últimas 24/60 amostras. Nas páginas públicas, cada barra mostra o pior estado observado no dia UTC, nos últimos 7/30 dias. Dias sem observações aparecem em cinza. Nenhum desses gráficos representa um SLA ou uma medição contínua de disponibilidade. Percentuais de uptime aparecem apenas na demonstração.

Os incidentes obtidos das páginas oficiais preservam os horários e as etapas das atualizações do provedor. O feed recente de incidentes é consultado a cada 15 minutos para importar também as resoluções e ocorrências anteriores; a consulta atual continua funcionando se o feed histórico falhar. Eventos de webhook usam os horários de recebimento/última alteração no LotmhPulse. O feed oficial guarda incidentes vistos pelo painel e marca como resolvidos os que deixam de constar no feed ativo após uma consulta bem-sucedida. Para histórico completo, configure seu adaptador para enviar também as resoluções, mesmo com o painel fechado.

## Persistência e deploy

Os dados são gravados em `.data/pulse.sqlite` com WAL. Configure `PULSE_DATA_DIR` para um volume persistente. Produção:

```sh
npm run build
npm start
```

Use um servidor/container **Node.js 24+ com volume persistente**, em uma única instância. Não publique esta versão em função serverless com filesystem efêmero: para Vercel ou múltiplas instâncias, substitua `src/lib/store.ts` por PostgreSQL ou outro banco compartilhado. A hospedagem Sites usa Workers e não executa diretamente este backend Next.js com SQLite nativo; o projeto permanece no workspace, pronto para hospedagem Node.

## SEO e páginas públicas

O domínio canônico é `https://lotmhubpulse.lotmhub.com.br`, configurável por `SITE_URL` antes do build. Há metadados próprios por página, Open Graph/Twitter, imagem social e JSON-LD.

- `/sobre`, `/faq`, `/termos`, `/privacidade`: informações do projeto, funcionamento e políticas da LotmHub.
- `/sitemap.xml` e `/mapa-do-site`: índices XML e visual, incluindo as páginas institucionais.
- `/robots.txt`: libera as páginas públicas e a API de leitura; restringe rastreamento de administração e escrita. A autenticação do admin continua sendo a proteção de acesso.
- `/llms.txt` e `/llms-full.txt`: conteúdo em texto para agentes, sem afirmar estados atuais a partir de documentos estáticos.
- `/feed.xml` e `/feed.xml?service=github`: RSS de eventos recebidos, ordenados pela última atualização.

A lista de serviços usa uma resposta compacta de `/api/status?view=directory`. As páginas de detalhes entregam as observações persistidas na primeira renderização e depois consultam atualizações. As linhas do tempo fechadas são renderizadas sob demanda.

## Validação

```sh
npm run typecheck
npm test
npm run build
# Em outro terminal: npm start -- --port 3011
npm run audit
```

As auditorias usam o build de produção, emulação móvel e perfis isolados do Chrome. Precisam do Chrome instalado. `AUDIT_BASE_URL` altera a origem local usada. Os relatórios completos ficam em `.reports/lighthouse` (ignorado pelo Git); os resumos ficam em `.docs/audits`. O comando falha quando acessibilidade ou SEO ficam abaixo de 100. A pontuação automatizada não substitui avaliação manual com tecnologias assistivas.

Para testar o admin, use uma instância local de teste com credenciais temporárias e execute `npm run audit -- --admin`, informando `AUDIT_ADMIN_USERNAME` e `AUDIT_ADMIN_PASSWORD` no ambiente. Não coloque segredos reais em arquivos de relatório. A auditoria do admin avalia acessibilidade, desempenho e boas práticas; SEO é excluído porque a rota é privada e não indexável.

Referência: [Route Handlers do Next.js](https://nextjs.org/docs/app/getting-started/route-handlers).

# lotmhPulse
