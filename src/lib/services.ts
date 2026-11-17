export type Status =
  "operational" | "degraded" | "outage" | "maintenance" | "unknown";
export type Category =
  | "Todos"
  | "Inteligência artificial"
  | "Cloud & infraestrutura"
  | "Desenvolvimento"
  | "Dados & pagamentos";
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
export const services: Service[] = [
  {
    id: "github",
    name: "GitHub",
    description: "Repositórios, Actions e Copilot",
    category: "Desenvolvimento",
    url: "https://www.githubstatus.com",
    api: "https://www.githubstatus.com/api/v2/summary.json",
    color: "#24292f",
    mark: "github",
  },
  {
    id: "claude",
    name: "Claude",
    description: "Claude, API e ferramentas de IA",
    category: "Inteligência artificial",
    url: "https://status.claude.com",
    api: "https://status.claude.com/api/v2/summary.json",
    color: "#cc785c",
    mark: "✳",
  },
  {
    id: "vercel",
    name: "Vercel",
    description: "Deploys, edge e hospedagem",
    category: "Cloud & infraestrutura",
    url: "https://www.vercel-status.com",
    api: "https://www.vercel-status.com/api/v2/summary.json",
    color: "#17191d",
    mark: "▲",
  },
  {
    id: "aws",
    name: "AWS",
    description: "Amazon Web Services",
    category: "Cloud & infraestrutura",
    url: "https://health.aws.amazon.com/health/status",
    color: "#f39a32",
    mark: "aws",
  },
  {
    id: "openai",
    name: "OpenAI",
    description: "ChatGPT, API e modelos",
    category: "Inteligência artificial",
    url: "https://status.openai.com",
    api: "https://status.openai.com/api/v2/summary.json",
    color: "#279886",
    mark: "◎",
  },
  {
    id: "microsoft",
    name: "Microsoft",
    description: "Microsoft 365 e serviços cloud",
    category: "Cloud & infraestrutura",
    url: "https://status.cloud.microsoft",
    color: "#737373",
    mark: "microsoft",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    description: "CDN, DNS e segurança",
    category: "Cloud & infraestrutura",
    url: "https://www.cloudflarestatus.com",
    api: "https://www.cloudflarestatus.com/api/v2/summary.json",
    color: "#ee8b24",
    mark: "cloud",
  },
  {
    id: "supabase",
    name: "Supabase",
    description: "Banco de dados, Auth e Storage",
    category: "Dados & pagamentos",
    url: "https://status.supabase.com",
    api: "https://status.supabase.com/api/v2/summary.json",
    color: "#3ecf8e",
    mark: "ϟ",
  },
  {
    id: "linear",
    name: "Linear",
    description: "Issues e gestão de projetos",
    category: "Desenvolvimento",
    url: "https://linearstatus.com",
    api: "https://linearstatus.com/api/v2/summary.json",
    color: "#6666df",
    mark: "◒",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Pagamentos e infraestrutura financeira",
    category: "Dados & pagamentos",
    url: "https://status.stripe.com",
    color: "#635bff",
    mark: "stripe",
  },
  {
    id: "google-cloud",
    name: "Google Cloud",
    description: "Compute, serviços e infraestrutura",
    category: "Cloud & infraestrutura",
    url: "https://status.cloud.google.com",
    color: "#4285f4",
    mark: "google",
  },
  {
    id: "netlify",
    name: "Netlify",
    description: "Deploys e plataforma web",
    category: "Desenvolvimento",
    url: "https://www.netlifystatus.com",
    api: "https://www.netlifystatus.com/api/v2/summary.json",
    color: "#29b9b9",
    mark: "⌗",
  },
];
export const statusLabels: Record<Status, string> = {
  operational: "Operacional",
  degraded: "Instabilidade",
  outage: "Indisponível",
  maintenance: "Manutenção",
  unknown: "Sem dados",
};
export type Incident = {
  id: string;
  service: string;
  title: string;
  message: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
};
export type ServiceComponent = {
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
