# Webhooks e APIs do LotmhPulse

O LotmhPulse recebe eventos em `POST /api/webhooks/[serviço]`. Os 16 endpoints abaixo estão implementados no projeto. Isso não significa que os provedores já estejam inscritos ou enviando eventos.

## URLs de recebimento

Prefixe cada caminho com a URL do LotmhPulse. Em produção, a base é `https://lotmhubpulse.lotmhub.com.br`. Na prévia local, a base é `http://localhost:3010`; em produção, use seu domínio HTTPS.

| Serviço          | Webhook de entrada (POST)        | Consulta oficial (GET)                                                |
| ---------------- | -------------------------------- | --------------------------------------------------------------------- |
| OpenRouter       | `/api/webhooks/openrouter`       | Adaptador pendente                                                    |
| Supabase         | `/api/webhooks/supabase`         | [API de status](https://status.supabase.com/api/v2/summary.json)      |
| GitHub           | `/api/webhooks/github`           | [API de status](https://www.githubstatus.com/api/v2/summary.json)     |
| Cloudflare       | `/api/webhooks/cloudflare`       | [API de status](https://www.cloudflarestatus.com/api/v2/summary.json) |
| Google Cloud     | `/api/webhooks/google-cloud`     | Adaptador pendente                                                    |
| Microsoft 365    | `/api/webhooks/microsoft`        | Adaptador pendente                                                    |
| Xbox             | `/api/webhooks/xbox`             | Adaptador pendente                                                    |
| Claude           | `/api/webhooks/claude`           | [API de status](https://status.claude.com/api/v2/summary.json)        |
| Vercel           | `/api/webhooks/vercel`           | [API de status](https://www.vercel-status.com/api/v2/summary.json)    |
| Asaas            | `/api/webhooks/asaas`            | [API de status](https://status.asaas.com/api/v2/summary.json)         |
| OpenAI           | `/api/webhooks/openai`           | [API de status](https://status.openai.com/api/v2/summary.json)        |
| HostGator        | `/api/webhooks/hostgator`        | Adaptador pendente                                                    |
| Render           | `/api/webhooks/render`           | [API de status](https://status.render.com/api/v2/summary.json)        |
| Resend           | `/api/webhooks/resend`           | [API de status](https://resend-status.com/api/v2/summary.json)        |
| Meta             | `/api/webhooks/meta`             | Adaptador pendente                                                    |
| Google AI Studio | `/api/webhooks/google-ai-studio` | Adaptador pendente                                                    |

A coluna GET lista as APIs configuradas em `src/lib/services.ts` e consultadas pelo servidor. Essas URLs não são webhooks. Os serviços sem API configurada aguardam um adaptador para enviar eventos ao endpoint de entrada. A Cloudflare tem um único endpoint para os dois links listados em [list.md](./list.md).

## Autenticação

Todos os endpoints de entrada usam o mesmo segredo definido em `WEBHOOK_SECRET` no ambiente do servidor:

```http
Authorization: Bearer SEU_WEBHOOK_SECRET
Content-Type: application/json
```

O valor real do segredo fica no ambiente, fora desta documentação. As credenciais de `/admin` não autenticam webhooks.

## Evento aceito

```json
{
  "id": "incident-001",
  "status": "degraded",
  "title": "Latência elevada na API",
  "message": "Estamos investigando o incidente."
}
```

| Campo     | Regra                                                                                           |
| --------- | ----------------------------------------------------------------------------------------------- |
| `id`      | Texto obrigatório, até 300 caracteres. Use o mesmo identificador nas atualizações do incidente. |
| `status`  | `operational`, `degraded`, `outage` ou `maintenance`.                                           |
| `title`   | Texto obrigatório, até 300 caracteres.                                                          |
| `message` | Texto obrigatório, até 5.000 caracteres.                                                        |

O corpo completo pode ter até 16 KiB. Textos vazios ou contendo somente espaços são rejeitados. `unknown` não é aceito como status de entrada.

Reenviar o mesmo `id` para o mesmo serviço atualiza o registro, sem duplicar o incidente. Envie `operational` com o mesmo `id` para resolvê-lo. O campo `status` também define o estado agregado do serviço: o adaptador deve considerar outros incidentes ainda ativos antes de informar que o serviço voltou ao normal.

Os horários são registrados no recebimento. O contrato de entrada atual não importa o histórico de componentes nem a linha do tempo completa do provedor; esses dados são obtidos pelas consultas oficiais quando disponíveis.

## Exemplo local

```sh
curl --request POST 'http://localhost:3010/api/webhooks/github' \
  --header 'Authorization: Bearer SEU_WEBHOOK_SECRET' \
  --header 'Content-Type: application/json' \
  --data '{
    "id": "incident-001",
    "status": "degraded",
    "title": "Atraso nos workflows",
    "message": "Investigando o incidente."
  }'
```

Resposta de sucesso:

```json
{ "received": true, "id": "incident-001" }
```

## Respostas HTTP

| Código | Significado                                       |
| ------ | ------------------------------------------------- |
| `200`  | Evento recebido e salvo.                          |
| `400`  | Corpo ausente, JSON inválido ou campos inválidos. |
| `401`  | Bearer token ausente ou incorreto.                |
| `404`  | Identificador do serviço não cadastrado.          |
| `405`  | Método HTTP diferente de POST.                    |
| `413`  | Corpo maior que 16 KiB.                           |
| `500`  | Falha ao salvar o evento.                         |
| `503`  | `WEBHOOK_SECRET` não configurado no servidor.     |

## Conectar um provedor

O endpoint usa o formato próprio descrito acima. Um provedor que envia payload nativo ou não permite configurar o cabeçalho Authorization precisa de um adaptador que normalize os campos e acrescente o Bearer token. Não basta cadastrar a URL do LotmhPulse nesses casos.

Depois de configurar o envio, verifique um evento de criação, uma atualização e uma resolução. O evento recebido tem prioridade sobre a consulta da página oficial por 15 minutos; a observação também perde validade após esse período sem novas atualizações. Para um serviço sem API de consulta, o adaptador precisa enviar observações periódicas para manter seu status atual.
