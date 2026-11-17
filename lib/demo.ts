import { services, type DashboardData, type Status } from "./services";
export function demoData(): DashboardData {
  const now = Date.now();
  return {
    demo: true,
    fetchedAt: new Date(now).toISOString(),
    snapshots: services.map((s, index) => ({
      service: s.id,
      status: s.id === "claude" ? "degraded" : "operational",
      updatedAt: new Date(now).toISOString(),
      source: "statuspage",
      history: Array.from({ length: 60 }, (_, i) => ({
        status: (s.id === "claude" && i > 48
          ? "degraded"
          : (index === 3 && i === 19) || (index === 6 && i === 36)
            ? "degraded"
            : "operational") as Status,
        at: new Date(now - (59 - i) * 3600000).toISOString(),
      })),
    })),
    incidents: [
      {
        id: "demo-claude",
        service: "claude",
        title: "Latência elevada na API do Claude",
        message:
          "Estamos investigando um aumento no tempo de resposta em algumas requisições da API. Novas atualizações serão compartilhadas em breve.",
        status: "degraded",
        createdAt: new Date(now - 38 * 60000).toISOString(),
        updatedAt: new Date(now - 12 * 60000).toISOString(),
      },
      {
        id: "demo-github",
        service: "github",
        title: "Atraso na execução de workflows do GitHub Actions",
        message:
          "O processamento dos workflows foi normalizado. Todos os sistemas estão operando normalmente.",
        status: "operational",
        createdAt: new Date(now - 5 * 3600000).toISOString(),
        updatedAt: new Date(now - 3 * 3600000).toISOString(),
      },
      {
        id: "demo-cloudflare",
        service: "cloudflare",
        title: "Instabilidade na rede em algumas regiões",
        message:
          "A conectividade foi restabelecida e o tráfego está normalizado em todas as regiões afetadas.",
        status: "operational",
        createdAt: new Date(now - 25 * 3600000).toISOString(),
        updatedAt: new Date(now - 23 * 3600000).toISOString(),
      },
    ],
  };
}
