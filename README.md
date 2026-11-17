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
- `/status/github`, `/status/vercel`, `/status/[serviço]`: páginas públicas individuais com status agregado, componentes oficiais quando disponíveis, histórico diário observado e incidentes.
- `/admin`: painel anterior com filtros, favoritos, demonstração e documentação dos webhooks. Não aparece na navegação pública. A rota exige autenticação HTTP Basic com `ADMIN_USERNAME` e `ADMIN_PASSWORD`, configurados no servidor. Sem essas variáveis, o acesso administrativo fica bloqueado. Essa autenticação existe somente em `/admin`: visitantes de `/` e `/status/*` nunca precisam entrar. Use HTTPS em produção. Os endpoints de escrita permanecem protegidos pelo Bearer token do servidor.

O site começa consultando as páginas oficiais. No admin, a opção “Explorar demonstração” permite visualizar dados fictícios, sempre identificados na interface. Favoritos e a preferência de alertas no painel são salvos neste navegador. Não são enviados e-mails ou notificações em segundo plano.

## Aparência

O seletor no cabeçalho oferece Claro, Escuro e Sistema. A escolha fica salva neste navegador e é compartilhada entre a lista, as páginas dos serviços e o admin. Sistema é o padrão e acompanha automaticamente mudanças no tema do dispositivo.

## Receber eventos

```sh
curl -X POST http://localhost:3000/api/webhooks/github \
  -H 'Authorization: Bearer SEU_WEBHOOK_SECRET' \
  -H 'Content-Type: application/json' \
  -d '{"id":"incident-001","status":"degraded","title":"Atraso nos workflows","message":"Investigando o incidente."}'
```

Campos obrigatórios: `id`, `status`, `title`, `message`. Status aceitos: `operational`, `degraded`, `outage`, `maintenance`. O mesmo `id` dentro de um serviço atualiza o incidente existente. Envie `operational` com o mesmo id para resolver o incidente. `status` representa o estado agregado do serviço; seu adaptador deve considerar outros incidentes ainda ativos. O horário de recebimento é registrado pelo servidor. Todas as alterações de estado ficam no histórico.

O endpoint usa um **formato próprio**. Payloads nativos de Statuspage, AWS EventBridge, Azure Service Health e outros devem passar por um adaptador que normalize o evento e inclua o Bearer token; não basta cadastrar a URL diretamente quando o provedor usa outro contrato. Use HTTPS em produção. O segredo nunca é exposto ao navegador.

## Fontes e histórico

O catálogo fica em `src/lib/services.ts`; adicione serviços ali para expandir o painel. Serviços com `api` tentam ler `/api/v2/summary.json`. AWS, Microsoft, Stripe e Google Cloud aguardam integração por webhook. Falhas de rede nunca são traduzidas em “Operacional”. A última observação perde validade após 15 minutos. Eventos de webhook têm prioridade por 15 minutos sobre consultas oficiais.

`GET /api/status` consulta as fontes no máximo uma vez por minuto por processo. A interface atualiza a cada minuto enquanto aberta; não há agendador em segundo plano. Consultas registram no máximo uma amostra por hora, além de mudanças de estado. No admin, as barras mostram as últimas 24/60 amostras. Nas páginas públicas, cada barra mostra o pior estado observado no dia UTC, nos últimos 7/30 dias. Dias sem observações aparecem em cinza. Nenhum desses gráficos representa um SLA ou uma medição contínua de disponibilidade. Percentuais de uptime aparecem apenas na demonstração.

Os timestamps dos incidentes representam recebimento/última alteração observada no LotmhPulse. O feed oficial guarda incidentes vistos pelo painel e marca como resolvidos os que deixam de constar no feed ativo após uma consulta bem-sucedida. Para histórico completo, configure seu adaptador para enviar também as resoluções, mesmo com o painel fechado.

## Persistência e deploy

Os dados são gravados em `.data/pulse.sqlite` com WAL. Configure `PULSE_DATA_DIR` para um volume persistente. Produção:

```sh
npm run build
npm start
```

Use um servidor/container **Node.js 24+ com volume persistente**, em uma única instância. Não publique esta versão em função serverless com filesystem efêmero: para Vercel ou múltiplas instâncias, substitua `src/lib/store.ts` por PostgreSQL ou outro banco compartilhado. A hospedagem Sites usa Workers e não executa diretamente este backend Next.js com SQLite nativo; o projeto permanece no workspace, pronto para hospedagem Node.

## Validação

```sh
npm run typecheck
npm test
npm run build
```

Referência: [Route Handlers do Next.js](https://nextjs.org/docs/app/getting-started/route-handlers).

# lotmhPulse
