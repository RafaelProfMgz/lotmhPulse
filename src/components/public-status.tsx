"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  ExternalLink,
  RefreshCw,
  Search,
} from "lucide-react";
import PublicHeader from "@/components/public-header";
import PublicFooter from "@/components/public-footer";
import Brand from "@/components/service-brand";
import {
  services,
  statusLabels,
  type DashboardData,
  type Service,
  type Status,
} from "@/lib/services";
import ComponentStatusList from "@/components/component-status-list";
import IncidentCard from "@/components/incident-card";
import IncidentTimeline from "@/components/incident-timeline";
import DailyStatusChart from "@/components/daily-status-chart";
import { dailyHistory } from "@/lib/status-history";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
const formatTime = (value: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(value));
const bannerTitles: Record<Status, string> = {
  operational: "Todos os sistemas operacionais",
  degraded: "Alguns sistemas apresentam instabilidade",
  outage: "Há sistemas indisponíveis",
  maintenance: "Manutenção em andamento",
  unknown: "Aguardando atualizações de status",
};

function StatusLabel({
  status,
  loading = false,
}: {
  status: Status;
  loading?: boolean;
}) {
  return (
    <span className={`ps-status ps-${status}`}>
      <i />
      {loading ? "Consultando…" : statusLabels[status]}
    </span>
  );
}

export default function PublicStatus({
  service,
  initialData,
}: {
  service?: Service;
  initialData?: DashboardData;
}) {
  const [data, setData] = useState<DashboardData | null>(initialData || null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [range, setRange] = useState(30);
  const [incidentLimit, setIncidentLimit] = useState(10);
  useEffect(() => {
    setIncidentLimit(10);
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(
          service
            ? `/api/status?service=${service.id}`
            : "/api/status?view=directory",
          {
            signal: controller.signal,
          },
        );
        if (!response.ok) throw new Error("Unavailable");
        const result = await response.json();
        if (!controller.signal.aborted) {
          setData(result);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    load();
    const timer = setInterval(load, 60000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [retry, service?.id]);
  const snapshot = data?.snapshots.find((item) => item.service === service?.id);
  const current = snapshot?.status || "unknown";
  const components = (snapshot?.components || []).filter(
    (component) =>
      !/^visit\s+\S+\s+for more information$/i.test(component.name),
  );
  const incidents = (data?.incidents || []).filter(
    (item) => item.service === service?.id,
  );
  const active = incidents.filter((item) => item.status !== "operational");
  const past = incidents
    .filter((item) => item.status === "operational")
    .sort(
      (a, b) =>
        Date.parse(b.sourceCreatedAt || b.createdAt) -
        Date.parse(a.sourceCreatedAt || a.createdAt),
    );
  const days = dailyHistory(
    snapshot?.history || [],
    new Date(data?.fetchedAt || "2000-01-01T00:00:00Z"),
    range,
  );
  const results = services.filter((item) =>
    `${item.name} ${item.description}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <div className="ps-page">
      <PublicHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className={`ps-main ${service ? "ps-detail" : "ps-directory"}`}
      >
        {service ? (
          <>
            <Link href="/" className="ps-back">
              <ArrowLeft size={14} />
              Todos os serviços
            </Link>
            <div className="ps-service-heading">
              <div className="ps-title-brand">
                <Brand service={service} />
                <div>
                  <h1>
                    {service.name}
                    <span> Status</span>
                  </h1>
                </div>
              </div>
              <a
                className="ps-official"
                href={service.url}
                target="_blank"
                rel="noreferrer"
              >
                Página oficial
                <ArrowUpRight size={14} />
              </a>
            </div>
            <p className="ps-service-description">{service.description}</p>
            <section
              className={`ps-system-banner ps-${current}`}
              aria-live="polite"
            >
              <span className="ps-system-icon">
                {current === "operational" ? (
                  <Check size={24} />
                ) : current === "unknown" ? (
                  <CircleHelp size={23} />
                ) : (
                  <Activity size={24} />
                )}
              </span>
              <div>
                <h2>
                  {loading && !data
                    ? "Consultando o status do serviço…"
                    : error
                      ? "Não foi possível atualizar o status"
                      : bannerTitles[current]}
                </h2>
                {(error || current === "unknown") && (
                  <p>
                    {error
                      ? "As últimas observações permanecem abaixo. Consulte a página oficial para confirmar."
                      : "Ainda não há dados recentes suficientes para informar o estado deste serviço."}
                  </p>
                )}
              </div>
            </section>
            <div className="ps-updated">
              <span>
                <Clock3 size={12} />
                {snapshot?.updatedAt
                  ? `Última observação: ${formatDate(snapshot.updatedAt)}, ${formatTime(snapshot.updatedAt)} UTC`
                  : "Aguardando a primeira atualização"}
              </span>
              <span className="ps-source">
                {snapshot?.source === "statuspage"
                  ? "Fonte: página oficial"
                  : snapshot?.source === "webhook"
                    ? "Fonte: eventos do serviço"
                    : ""}
              </span>
            </div>
            {error && (
              <button
                className="ps-retry"
                onClick={() => setRetry((value) => value + 1)}
              >
                <RefreshCw size={13} />
                Tentar novamente
              </button>
            )}
            {active.length > 0 && (
              <section
                className="ps-active-incidents"
                aria-label="Incidentes ativos"
              >
                {active.map((incident) => (
                  <article
                    key={incident.id}
                    id={`incident-${incident.id}`}
                    className={`ps-active-incident ps-${incident.status}`}
                  >
                    <span className="ps-incident-tag">
                      INCIDENTE EM ANDAMENTO
                    </span>
                    <h3>{incident.title}</h3>
                    <IncidentTimeline incident={incident} />
                  </article>
                ))}
              </section>
            )}
            {components.length && data ? (
              <ComponentStatusList
                components={components}
                now={data.fetchedAt}
              />
            ) : (
              <section className="ps-components-section">
                <div className="ps-section-heading">
                  <h2>Sistemas e componentes</h2>
                </div>
                <div className="ps-components">
                  <div className="ps-component-row">
                    <span>{service.name}</span>
                    <StatusLabel status={current} loading={loading && !data} />
                  </div>
                </div>
              </section>
            )}
            {!components.length && (
              <section className="ps-history-section">
                <div className="ps-section-heading">
                  <h2>Histórico de status</h2>
                  <label className="ps-range">
                    <span className="sr-only">Período do histórico</span>
                    <select
                      value={range}
                      onChange={(event) => setRange(Number(event.target.value))}
                    >
                      <option value={30}>Últimos 30 dias</option>
                      <option value={7}>Últimos 7 dias</option>
                    </select>
                    <ChevronDown size={13} />
                  </label>
                </div>
                <div className="ps-history-panel">
                  <div className="ps-history-top">
                    <span>{service.name}</span>
                    <StatusLabel status={current} loading={loading && !data} />
                  </div>
                  <DailyStatusChart
                    history={snapshot?.history || []}
                    now={data?.fetchedAt || "2000-01-01T00:00:00Z"}
                    range={range}
                    label={service.name}
                  />
                  <div className="ps-history-axis">
                    <span>
                      {data ? formatDate(days[0].date + "T12:00:00Z") : "—"}
                    </span>
                    <span>Hoje</span>
                  </div>
                </div>
                <div className="ps-legend">
                  {(
                    [
                      "operational",
                      "degraded",
                      "outage",
                      "maintenance",
                      "unknown",
                    ] as Status[]
                  ).map((state) => (
                    <span key={state}>
                      <i className={`ps-${state}`} />
                      {state === "unknown"
                        ? "Sem observações"
                        : statusLabels[state]}
                    </span>
                  ))}
                </div>
                <p className="ps-note">
                  Cada barra representa um dia em UTC e mostra o pior estado
                  observado. Dias sem registros ficam em cinza; o histórico
                  começa quando o LotmhPulse recebe as primeiras atualizações.
                </p>
              </section>
            )}
            <section className="ps-past-section">
              <div className="ps-section-heading">
                <h2>Incidentes anteriores</h2>
                <span>
                  {past.length
                    ? `${past.length} registrado${past.length === 1 ? "" : "s"}`
                    : ""}
                </span>
              </div>
              {past.length ? (
                <div className="ps-past-list">
                  {past.slice(0, incidentLimit).map((incident) => (
                    <IncidentCard key={incident.id} incident={incident} />
                  ))}
                  {past.length > incidentLimit && (
                    <button
                      className="ps-load-more"
                      onClick={() => setIncidentLimit((limit) => limit + 10)}
                    >
                      Ver mais incidentes
                      <ChevronDown size={14} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="ps-no-incidents">
                  <span>
                    <Check size={19} />
                  </span>
                  <div>
                    <h3>
                      {loading
                        ? "Consultando incidentes…"
                        : "Nenhum incidente anterior registrado"}
                    </h3>
                    <p>
                      As atualizações recebidas para este serviço aparecerão
                      aqui.
                    </p>
                  </div>
                </div>
              )}
            </section>
            <div className="ps-detail-end">
              <Link className="ps-back" href="/">
                <ArrowLeft size={14} />
                Consultar outro serviço
              </Link>
              <a
                className="ps-official"
                href={service.url}
                target="_blank"
                rel="noreferrer"
              >
                Ver histórico na fonte oficial
                <ExternalLink size={13} />
              </a>
            </div>
          </>
        ) : (
          <>
            <section className="ps-hero">
              <h1>Status dos serviços</h1>
            </section>
            <div className="ps-directory-toolbar">
              <label className="ps-search">
                <Search size={17} />
                <input
                  type="search"
                  aria-label="Buscar serviço"
                  placeholder="Qual serviço você quer consultar?"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <span role="status" aria-live="polite">
                {results.length} {results.length === 1 ? "serviço" : "serviços"}
              </span>
            </div>
            {error && (
              <div className="ps-fetch-error" role="alert">
                <span>Não foi possível atualizar os status agora.</span>
                <button onClick={() => setRetry((value) => value + 1)}>
                  Tentar novamente
                  <RefreshCw size={13} />
                </button>
              </div>
            )}
            <section
              className="ps-service-list"
              aria-label="Serviços disponíveis"
            >
              {results.map((item) => {
                const state =
                  data?.snapshots.find((s) => s.service === item.id)?.status ||
                  "unknown";
                return (
                  <Link
                    className="ps-service-option"
                    href={`/status/${item.id}`}
                    key={item.id}
                  >
                    <span className="ps-service-option-brand">
                      <Brand service={item} />
                    </span>
                    <span className="ps-service-option-text">
                      <strong>{item.name}</strong>
                      <span>{item.description}</span>
                    </span>
                    <StatusLabel status={state} loading={loading && !data} />
                    <ChevronRight className="ps-option-arrow" size={17} />
                  </Link>
                );
              })}
              {results.length === 0 && (
                <div className="ps-search-empty" role="status">
                  <Search size={24} />
                  <h2>Nenhum serviço encontrado</h2>
                  <p>Tente outro nome para encontrar o que procura.</p>
                  <button onClick={() => setQuery("")}>
                    Ver todos os serviços
                  </button>
                </div>
              )}
            </section>
            <p className="ps-directory-note">
              <RefreshCw size={12} />
              Atualização automática a cada minuto.
            </p>
          </>
        )}
      </main>
      <PublicFooter serviceId={service?.id} serviceName={service?.name} />
    </div>
  );
}
