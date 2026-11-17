export type Status =
  "operational" | "degraded" | "outage" | "maintenance" | "unknown";
export type Category =
  | "Todos"
  | "Inteligência artificial"
  | "Cloud & infraestrutura"
  | "Desenvolvimento"
  | "Dados & pagamentos"
  | "Jogos"
  | "Comunicação";
export type Service = {
  id: string;
  name: string;
  description: string;
  category: Category;
  url: string;
  api?: string;
  color: string;
  mark: string;
};
// Catálogo definido a partir de .docs/list.md; links do mesmo provedor são agrupados.
export const services: Service[] = [
  {
    id: "openrouter",
    name: "OpenRouter",
    description: "API e roteamento de modelos de IA",
    category: "Inteligência artificial",
    url: "https://status.openrouter.ai/",
    color: "#7a7a92",
    mark: "network",
  },
  {
    id: "supabase",
    name: "Supabase",
    description: "Banco de dados, Auth e Storage",
    category: "Dados & pagamentos",
    url: "https://status.supabase.com/history",
    api: "https://status.supabase.com/api/v2/summary.json",
    color: "#3ecf8e",
    mark: "ϟ",
  },
  {
    id: "github",
    name: "GitHub",
    description: "Repositórios, Actions e Copilot",
    category: "Desenvolvimento",
    url: "https://www.githubstatus.com/",
    api: "https://www.githubstatus.com/api/v2/summary.json",
    color: "#24292f",
    mark: "github",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    description: "CDN, DNS e segurança",
    category: "Cloud & infraestrutura",
    url: "https://www.cloudflarestatus.com/services",
    api: "https://www.cloudflarestatus.com/api/v2/summary.json",
    color: "#ee8b24",
    mark: "cloud",
  },
  {
    id: "google-cloud",
    name: "Google Cloud",
    description: "Compute, serviços e infraestrutura",
    category: "Cloud & infraestrutura",
    url: "https://status.cloud.google.com/?hl=pt-br",
    color: "#4285f4",
    mark: "google",
  },
  {
    id: "microsoft",
    name: "Microsoft 365",
    description: "Microsoft 365 e serviços de produtividade",
    category: "Cloud & infraestrutura",
    url: "https://status.cloud.microsoft/m365/referrer=serviceStatusRedirect",
    color: "#737373",
    mark: "microsoft",
  },
  {
    id: "xbox",
    name: "Xbox",
    description: "Rede Xbox, conta e jogos",
    category: "Jogos",
    url: "https://support.xbox.com/pt-BR/xbox-live-status",
    color: "#107c10",
    mark: "xbox",
  },
  {
    id: "claude",
    name: "Claude",
    description: "Claude, API e ferramentas de IA",
    category: "Inteligência artificial",
    url: "https://status.claude.com/",
    api: "https://status.claude.com/api/v2/summary.json",
    color: "#cc785c",
    mark: "✳",
  },
  {
    id: "vercel",
    name: "Vercel",
    description: "Deploys, edge e hospedagem",
    category: "Cloud & infraestrutura",
    url: "https://www.vercel-status.com/",
    api: "https://www.vercel-status.com/api/v2/summary.json",
    color: "#17191d",
    mark: "▲",
  },
  {
    id: "asaas",
    name: "Asaas",
    description: "Cobranças, Pix e pagamentos",
    category: "Dados & pagamentos",
    url: "https://status.asaas.com/",
    api: "https://status.asaas.com/api/v2/summary.json",
    color: "#1778bc",
    mark: "credit-card",
  },
  {
    id: "openai",
    name: "OpenAI",
    description: "ChatGPT, API e modelos",
    category: "Inteligência artificial",
    url: "https://status.openai.com/",
    api: "https://status.openai.com/api/v2/summary.json",
    color: "#279886",
    mark: "◎",
  },
  {
    id: "hostgator",
    name: "HostGator",
    description: "Hospedagem, servidores e e-mail",
    category: "Cloud & infraestrutura",
    url: "https://status.hostgator.com.br/",
    color: "#e5a936",
    mark: "server",
  },
  {
    id: "render",
    name: "Render",
    description: "Aplicações, deploys e bancos de dados",
    category: "Cloud & infraestrutura",
    url: "https://status.render.com/",
    api: "https://status.render.com/api/v2/summary.json",
    color: "#996ff8",
    mark: "layers",
  },
  {
    id: "resend",
    name: "Resend",
    description: "Envio de e-mails, API e webhooks",
    category: "Comunicação",
    url: "https://resend-status.com/",
    api: "https://resend-status.com/api/v2/summary.json",
    color: "#737b86",
    mark: "mail",
  },
  {
    id: "meta",
    name: "Meta",
    description: "Plataformas e produtos empresariais",
    category: "Comunicação",
    url: "https://metastatus.com/",
    color: "#1877f2",
    mark: "infinity",
  },
  {
    id: "google-ai-studio",
    name: "Google AI Studio",
    description: "Gemini API e ferramentas de IA",
    category: "Inteligência artificial",
    url: "https://aistudio.google.com/status",
    color: "#7199ec",
    mark: "sparkles",
  },
];
export const statusLabels: Record<Status, string> = {
  operational: "Operacional",
  degraded: "Instabilidade",
  outage: "Indisponível",
  maintenance: "Manutenção",
  unknown: "Sem dados",
};
export type IncidentUpdate = {
  id: string;
  stage: string;
  message: string;
  at: string;
};
export type IncidentDetails = {
  updates: IncidentUpdate[];
  sourceCreatedAt?: string;
  sourceUpdatedAt?: string;
};
export type Incident = Partial<IncidentDetails> & {
  id: string;
  service: string;
  title: string;
  message: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
};
export type ServiceComponent = {
  history?: { status: Status; at: string }[];
  id: string;
  name: string;
  status: Status;
  group: boolean;
  groupId: string | null;
  position: number;
  updatedAt: string;
};
export type Snapshot = {
  components?: ServiceComponent[];
  service: string;
  status: Status;
  updatedAt: string | null;
  source: "webhook" | "statuspage" | "none";
  history: { status: Status; at: string }[];
};
export type DashboardData = {
  snapshots: Snapshot[];
  incidents: Incident[];
  fetchedAt: string;
  demo?: boolean;
};
