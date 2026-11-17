"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  LayoutGrid,
  Menu,
  Radio,
  RefreshCw,
  Search,
  Server,
  Settings2,
  ShieldCheck,
  Star,
  Terminal,
  Webhook,
  X,
  Zap,
} from "lucide-react";
import {
  services,
  statusLabels,
  type Service,
  type Status,
  type DashboardData,
  type Incident,
  type Category,
} from "@/lib/services";
import { demoData } from "@/lib/demo";
import ThemeSelector from "@/components/theme-selector";
import Brand from "@/components/service-brand";
type View = "overview" | "incidents" | "favorites" | "webhooks";
function relative(date: string) {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(date)) / 60000),
  );
  return minutes < 1
    ? "agora"
    : minutes < 60
      ? `há ${minutes} min`
      : minutes < 1440
        ? `há ${Math.floor(minutes / 60)} h`
        : `há ${Math.floor(minutes / 1440)} d`;
}
export default function Dashboard() {
  const requestVersion = useRef(0);
  const [view, setView] = useState<View>("overview");
  const [data, setData] = useState<DashboardData | null>(null);
  const [mode, setMode] = useState<"live" | "demo">("live");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("Todos");
  const [status, setStatus] = useState("all");
  const [period, setPeriod] = useState(60);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selected, setSelected] = useState<Service | null>(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [onlyActive, setOnlyActive] = useState(false);
  const [alertSaved, setAlertSaved] = useState(false);
  const [origin, setOrigin] = useState("http://localhost:3000");
  useEffect(() => {
    try {
      setFavorites(JSON.parse(localStorage.getItem("pulse-favorites") || "[]"));
      setAlertSaved(localStorage.getItem("pulse-alerts") === "true");
    } catch {}
    setOrigin(window.location.origin);
  }, []);
  const load = useCallback(async () => {
    const version = ++requestVersion.current;
    setLoading(true);
    setError("");
    try {
      if (mode === "demo") setData(demoData());
      else {
        const r = await fetch("/api/status");
        if (!r.ok) throw new Error();
        const result = await r.json();
        if (version === requestVersion.current) setData(result);
      }
    } catch {
      if (version === requestVersion.current)
        setError("Não foi possível atualizar os serviços. Tente novamente.");
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, [mode]);
  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [load]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
        setAlertOpen(false);
        setMenuOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        document.getElementById("service-search")?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(next);
    localStorage.setItem("pulse-favorites", JSON.stringify(next));
  };
  const snapshot = (id: string) =>
    data?.snapshots.find((s) => s.service === id);
  const operational =
    data?.snapshots.filter((s) => s.status === "operational").length || 0;
  const degraded =
    data?.snapshots.filter(
      (s) => s.status === "degraded" || s.status === "outage",
    ).length || 0;
  const unknown =
    services.length -
    (data?.snapshots.filter((s) => s.status !== "unknown").length || 0);
  const active =
    data?.incidents.filter((i) => i.status !== "operational") || [];
  const visible = services.filter(
    (s) =>
      (view !== "favorites" || favorites.includes(s.id)) &&
      (category === "Todos" || s.category === category) &&
      (status === "all" || snapshot(s.id)?.status === status) &&
      `${s.name} ${s.description}`.toLowerCase().includes(query.toLowerCase()),
  );
  const nav = (next: View) => {
    setView(next);
    setMenuOpen(false);
  };
  const alertEnabled = alertSaved && active.length > 0;
  const webhookExample = `curl -X POST ${origin}/api/webhooks/github \\\n  -H 'Authorization: Bearer SEU_WEBHOOK_SECRET' \\\n  -H 'Content-Type: application/json' \\\n  -d '{"id":"incident-001","status":"degraded",\n       "title":"Atraso nos workflows",\n       "message":"Investigando o incidente."}'`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(webhookExample);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Não foi possível copiar. Selecione o exemplo para copiá-lo.");
    }
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <a className="wordmark" href="/admin" aria-label="LotmhPulse admin">
          <span className="brand-symbol">
            <Activity size={23} />
          </span>
          LotmhPulse<span className="brand-dot">.</span>
        </a>
        <span className="workspace-label">SEU OBSERVATÓRIO DIGITAL</span>
        <nav aria-label="Navegação principal">
          <span className="nav-section">WORKSPACE</span>
          <button
            className={view === "overview" ? "active" : ""}
            onClick={() => nav("overview")}
          >
            <LayoutGrid size={18} />
            Visão geral<span className="nav-count">{services.length}</span>
          </button>
          <button
            className={view === "incidents" ? "active" : ""}
            onClick={() => nav("incidents")}
          >
            <Activity size={18} />
            Incidentes
            {active.length > 0 && (
              <span className="incident-count">{active.length}</span>
            )}
          </button>
          <button
            className={view === "favorites" ? "active" : ""}
            onClick={() => nav("favorites")}
          >
            <Star size={18} />
            Meus favoritos
            {favorites.length > 0 && (
              <span className="nav-count">{favorites.length}</span>
            )}
          </button>
          <span className="nav-section second">FERRAMENTAS</span>
          <button
            className={view === "webhooks" ? "active" : ""}
            onClick={() => nav("webhooks")}
          >
            <Webhook size={18} />
            Webhooks<span className="new-label">API</span>
          </button>
          <button
            onClick={() => {
              nav("webhooks");
              setTimeout(
                () =>
                  document
                    .getElementById("documentation")
                    ?.scrollIntoView({ behavior: "smooth" }),
                100,
              );
            }}
          >
            <BookOpen size={18} />
            Documentação
            <ArrowUpRight size={14} className="nav-end" />
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="dev-note">
            <span className="mini-orbit">
              <Zap size={17} />
            </span>
            <strong>Sua stack. Em sintonia.</strong>
            <p>
              Menos abas abertas.
              <br />
              Mais contexto para criar.
            </p>
            <button onClick={() => nav("webhooks")}>
              Explore a API <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="sidebar-foot">
            <span className="tiny-dot" />
            Feito para quem constrói<span>v1.0</span>
          </div>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="mobile-scrim"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-menu icon-button"
              aria-label="Abrir menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>
              {view === "overview"
                ? "Visão geral"
                : view === "favorites"
                  ? "Meus favoritos"
                  : view === "incidents"
                    ? "Incidentes"
                    : "Webhooks"}
            </strong>
          </div>
          <div className="topbar-right">
            <ThemeSelector />
            <span className="live-pill">
              <span className={`tiny-dot ${mode === "demo" ? "amber" : ""}`} />
              {mode === "demo" ? "Modo demonstração" : "Monitoramento ao vivo"}
            </span>
            <span className="top-divider" />
            <button
              className="notification icon-button"
              aria-label="Configurar alertas no painel"
              onClick={() => setAlertOpen(true)}
            >
              <Bell size={18} />
              {alertEnabled && <i />}
            </button>
            <span className="avatar">LH</span>
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span />
                THE INTERNET, AT A GLANCE
              </div>
              <h1>
                {view === "overview"
                  ? "O pulso da sua stack."
                  : view === "favorites"
                    ? "Sua stack, mais perto."
                    : view === "incidents"
                      ? "Cada incidente, em contexto."
                      : "Conecte. Receba. Acompanhe."}
              </h1>
              <p>
                {view === "webhooks"
                  ? "Transforme eventos dos seus serviços em atualizações no painel."
                  : "Saiba o que está no ar. Entenda o que está acontecendo."}
              </p>
            </div>
            <div className="heading-actions">
              <button
                className="button secondary"
                onClick={load}
                disabled={loading}
              >
                <RefreshCw size={15} className={loading ? "spinning" : ""} />
                {loading ? "Atualizando" : "Atualizar"}
              </button>
              <button
                className="button dark"
                onClick={() => setAlertOpen(true)}
              >
                <Bell size={15} />
                Configurar alertas
              </button>
            </div>
          </div>
          <div className="data-mode">
            <span>
              <Radio size={13} />
              {mode === "demo"
                ? "Dados ilustrativos para explorar o painel. Não representam o status atual dos serviços."
                : "Dados de páginas oficiais e webhooks. Serviços sem integração aguardam eventos."}
            </span>
            <button
              onClick={() => {
                setData(null);
                setMode(mode === "live" ? "demo" : "live");
              }}
            >
              {mode === "demo" ? "Ver dados reais" : "Explorar demonstração"}
              <ArrowRight size={13} />
            </button>
          </div>
          {error && (
            <div role="alert" className="error-banner">
              {error}
            </div>
          )}
          {alertEnabled && (
            <button className="alert-banner" onClick={() => nav("incidents")}>
              <Bell size={15} />
              {active.length} incidente(s) ativo(s) na stack. Ver atualizações{" "}
              <ArrowRight size={15} />
            </button>
          )}
          {view === "webhooks" ? (
            <section className="integration-view">
              <div className="integration-header">
                <span className="integration-icon">
                  <Webhook size={28} />
                </span>
                <div>
                  <span className="section-kicker">EVENTOS EM TEMPO REAL</span>
                  <h2>Uma entrada para todos os seus serviços.</h2>
                  <p>
                    Envie eventos normalizados e acompanhe as mudanças na sua
                    stack.
                  </p>
                </div>
              </div>
              <div className="integration-grid">
                <article className="panel">
                  <h3>Endpoint de recebimento</h3>
                  <div className="endpoint">
                    <span>POST</span>/api/webhooks/[serviço]
                  </div>
                  <p>
                    Use o identificador de um serviço cadastrado, como{" "}
                    <code>github</code>, <code>claude</code> ou <code>aws</code>
                    . O token é configurado no servidor em{" "}
                    <code>WEBHOOK_SECRET</code>.
                  </p>
                  <div className="code-heading">
                    <span>
                      <Terminal size={15} />
                      Exemplo de evento
                    </span>
                    <button className="text-button" onClick={copy}>
                      {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
                      {copied ? "Copiado" : "Copiar"}
                    </button>
                  </div>
                  <pre>{webhookExample}</pre>
                </article>
                <article className="panel" id="documentation">
                  <span className="section-kicker">GUIA RÁPIDO</span>
                  <h3>Do evento ao painel</h3>
                  {[
                    [
                      "01",
                      "Configure seu segredo",
                      "Defina WEBHOOK_SECRET no ambiente do servidor e reinicie a aplicação.",
                    ],
                    [
                      "02",
                      "Conecte seu provedor",
                      "Use um adaptador para converter o payload do provedor para o formato deste endpoint.",
                    ],
                    [
                      "03",
                      "Acompanhe as mudanças",
                      "Eventos autenticados atualizam o status e ficam salvos no histórico.",
                    ],
                  ].map(([n, t, d]) => (
                    <div className="setup-step" key={n}>
                      <span>{n}</span>
                      <div>
                        <strong>{t}</strong>
                        <p>{d}</p>
                      </div>
                    </div>
                  ))}
                  <div className="info-note">
                    <ShieldCheck size={19} />
                    <span>
                      Autenticação Bearer obrigatória. Nunca compartilhe o
                      segredo no código do navegador.
                    </span>
                  </div>
                </article>
              </div>
              <article className="panel schema-panel">
                <h3>Formato dos eventos</h3>
                <div className="schema-row">
                  <code>id</code>
                  <span>
                    Identificador estável do incidente. Reenviar atualiza o
                    mesmo registro.
                  </span>
                </div>
                <div className="schema-row">
                  <code>status</code>
                  <span>operational · degraded · outage · maintenance</span>
                </div>
                <div className="schema-row">
                  <code>title / message</code>
                  <span>
                    Título e descrição da atualização, ambos obrigatórios.
                  </span>
                </div>
                <p className="muted">
                  AWS, Microsoft, Stripe e Google Cloud aguardam seu adaptador
                  ou webhook. Os demais tentam consultar as APIs públicas
                  configuradas.
                </p>
              </article>
            </section>
          ) : (
            <>
              <section
                className={`health-banner ${degraded ? "has-incident" : ""}`}
              >
                <div className="health-icon">
                  {degraded ? (
                    <Activity size={25} />
                  ) : unknown === services.length ? (
                    <Radio size={25} />
                  ) : (
                    <CheckCheck size={25} />
                  )}
                </div>
                <div className="health-copy">
                  <strong>
                    {loading && !data
                      ? "Consultando sua stack…"
                      : degraded
                        ? `${degraded} serviço${degraded > 1 ? "s" : ""} com instabilidade`
                        : unknown === services.length
                          ? "Aguardando dados dos serviços"
                          : unknown
                            ? "Serviços com dados estão operacionais"
                            : "Sua stack está operando normalmente"}
                  </strong>
                  <p>
                    {degraded
                      ? "Alguns serviços precisam de atenção. Acompanhe as atualizações abaixo."
                      : unknown
                        ? "Os serviços sem dados aparecem identificados no painel."
                        : "Tudo certo por aqui. Você pode voltar a construir."}
                  </p>
                </div>
                <div className="health-update">
                  <span className="tiny-dot" />
                  {data
                    ? `Atualizado ${relative(data.fetchedAt)}`
                    : "Sincronizando"}
                  <span className="signal-bars">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </section>
              <section className="stats-grid" aria-label="Resumo dos serviços">
                <div className="stat-card">
                  <span>
                    Serviços monitorados
                    <Server size={16} />
                  </span>
                  <div>
                    <strong>{services.length}</strong>
                    <small>toda a sua stack, em um lugar</small>
                  </div>
                </div>
                <div className="stat-card">
                  <span>
                    Operacionais
                    <span className="stat-dot green" />
                  </span>
                  <div>
                    <strong>{operational.toString().padStart(2, "0")}</strong>
                    <small>
                      <span className="green-text">
                        {services.length
                          ? Math.round((operational / services.length) * 100)
                          : 0}
                        %
                      </span>{" "}
                      dos serviços
                    </small>
                  </div>
                </div>
                <div className="stat-card">
                  <span>
                    Com instabilidade
                    <span className="stat-dot amber" />
                  </span>
                  <div>
                    <strong>{degraded.toString().padStart(2, "0")}</strong>
                    <small>
                      {degraded
                        ? "acompanhando de perto"
                        : "nenhuma instabilidade detectada"}
                    </small>
                  </div>
                </div>
                <div className="stat-card">
                  <span>
                    Sem dados
                    <Radio size={16} />
                  </span>
                  <div>
                    <strong>{unknown.toString().padStart(2, "0")}</strong>
                    <small>aguardando integração ou evento</small>
                  </div>
                </div>
              </section>
              {view !== "incidents" && (
                <section className="services-section">
                  <div className="section-heading">
                    <div>
                      <h2>
                        {view === "favorites"
                          ? "Seus favoritos"
                          : "Seus serviços"}
                        <span className="count-chip">
                          {view === "favorites"
                            ? favorites.length
                            : services.length}
                        </span>
                      </h2>
                      <p>
                        {view === "favorites"
                          ? "Os serviços que fazem parte do seu dia a dia."
                          : "Um olhar em tudo que mantém suas ideias funcionando."}
                      </p>
                    </div>
                    <div className="period-control">
                      <Clock size={14} />
                      <select
                        aria-label="Período de histórico"
                        value={period}
                        onChange={(e) => setPeriod(Number(e.target.value))}
                      >
                        <option value={60}>Últimas 60 amostras</option>
                        <option value={24}>Últimas 24 amostras</option>
                      </select>
                      <ChevronDown size={13} />
                    </div>
                  </div>
                  <div className="filter-row">
                    <label className="search-input">
                      <Search size={17} />
                      <input
                        id="service-search"
                        aria-label="Buscar um serviço"
                        placeholder="Buscar um serviço..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      <kbd>⌘ K</kbd>
                    </label>
                    <div className="filter-select">
                      <LayoutGrid size={15} />
                      <select
                        aria-label="Filtrar por categoria"
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as Category)
                        }
                      >
                        {(
                          [
                            "Todos",
                            "Inteligência artificial",
                            "Cloud & infraestrutura",
                            "Desenvolvimento",
                            "Dados & pagamentos",
                          ] as Category[]
                        ).map((c) => (
                          <option key={c} value={c}>
                            {c === "Todos" ? "Todas as categorias" : c}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={13} />
                    </div>
                    <div className="filter-select">
                      <span className="tiny-dot" />
                      <select
                        aria-label="Filtrar por status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        <option value="all">Todos os status</option>
                        {Object.entries(statusLabels).map(([v, l]) => (
                          <option value={v} key={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={13} />
                    </div>
                    <span className="results-count">
                      {visible.length} serviços
                    </span>
                  </div>
                  <div className="service-grid">
                    {visible.map((service) => {
                      const item = snapshot(service.id);
                      const state = item?.status || "unknown";
                      const history = item?.history.slice(-period) || [];
                      return (
                        <article className="service-card" key={service.id}>
                          <div className="card-top">
                            <Brand service={service} />
                            <span className={`status-badge ${state}`}>
                              <span />
                              {statusLabels[state]}
                            </span>
                            <button
                              className={`favorite-button ${favorites.includes(service.id) ? "is-favorite" : ""}`}
                              aria-label={`${favorites.includes(service.id) ? "Remover" : "Adicionar"} ${service.name} dos favoritos`}
                              onClick={() => toggleFavorite(service.id)}
                            >
                              <Star
                                size={15}
                                fill={
                                  favorites.includes(service.id)
                                    ? "currentColor"
                                    : "none"
                                }
                              />
                            </button>
                          </div>
                          <button
                            className="service-name"
                            onClick={() => setSelected(service)}
                          >
                            {service.name}
                            <ArrowUpRight size={15} />
                          </button>
                          <p className="service-description">
                            {service.description}
                          </p>
                          <button
                            className="history-bars"
                            aria-label={`Ver histórico de ${service.name}`}
                            onClick={() => setSelected(service)}
                          >
                            {Array.from({ length: 60 }, (_, i) => {
                              const observation =
                                history[i - (60 - history.length)];
                              return (
                                <span
                                  key={i}
                                  className={observation?.status || "unknown"}
                                  title={
                                    observation
                                      ? `${statusLabels[observation.status]} · ${new Date(observation.at).toLocaleString("pt-BR")}`
                                      : "Sem amostra"
                                  }
                                />
                              );
                            })}
                          </button>
                          <div className="card-bottom">
                            <span>
                              {history.length
                                ? `${history.length} ${history.length === 1 ? "amostra registrada" : "amostras registradas"}`
                                : "Aguardando primeira amostra"}
                            </span>
                            <button onClick={() => setSelected(service)}>
                              {mode === "demo"
                                ? service.id === "claude"
                                  ? "99,82% uptime"
                                  : "100% uptime"
                                : item?.source === "webhook"
                                  ? "Via webhook"
                                  : item?.source === "statuspage"
                                    ? "Página oficial"
                                    : "Conectar serviço"}
                              <ArrowUpRight size={12} />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  {visible.length === 0 && (
                    <div className="empty-state">
                      <Search size={28} />
                      <h3>
                        {view === "favorites"
                          ? "Sua stack favorita começa aqui"
                          : "Nenhum serviço encontrado"}
                      </h3>
                      <p>
                        {view === "favorites"
                          ? "Marque a estrela nos serviços para reunir seus favoritos."
                          : "Tente outro nome ou ajuste os filtros."}
                      </p>
                      <button
                        className="button secondary"
                        onClick={() => {
                          setQuery("");
                          setCategory("Todos");
                          setStatus("all");
                          if (view === "favorites") nav("overview");
                        }}
                      >
                        Ver todos os serviços
                      </button>
                    </div>
                  )}
                  <div className="history-legend">
                    <span>
                      <i className="green" />
                      Operacional
                    </span>
                    <span>
                      <i className="amber" />
                      Instabilidade
                    </span>
                    <span>
                      <i className="red" />
                      Indisponível
                    </span>
                    <span>
                      <i className="gray" />
                      Sem dados
                    </span>
                    <span className="legend-note">
                      Cada barra representa uma amostra registrada.
                    </span>
                  </div>
                </section>
              )}
              <section className="incidents-section">
                <div className="section-heading">
                  <div>
                    <h2>
                      Últimos incidentes
                      <span className="subtle-live">
                        <span className="tiny-dot" />
                        FEED DE ATUALIZAÇÕES
                      </span>
                    </h2>
                    <p>
                      O que aconteceu, o que está acontecendo e o que já foi
                      resolvido.
                    </p>
                  </div>
                  {view === "incidents" ? (
                    <button
                      className={`button secondary ${onlyActive ? "selected" : ""}`}
                      onClick={() => setOnlyActive(!onlyActive)}
                    >
                      <Settings2 size={14} />
                      {onlyActive ? "Somente ativos" : "Todos os incidentes"}
                    </button>
                  ) : (
                    <button
                      className="text-button"
                      onClick={() => nav("incidents")}
                    >
                      Ver histórico completo <ArrowRight size={15} />
                    </button>
                  )}
                </div>
                <div className="incident-list">
                  {(data?.incidents || [])
                    .filter((i) => !onlyActive || i.status !== "operational")
                    .slice(0, view === "incidents" ? 100 : 3)
                    .map((incident) => (
                      <IncidentRow
                        key={`${incident.service}-${incident.id}`}
                        incident={incident}
                        onClick={() =>
                          setSelected(
                            services.find((s) => s.id === incident.service)!,
                          )
                        }
                      />
                    ))}
                  {(!data?.incidents.length ||
                    (onlyActive && !active.length)) && (
                    <div className="incident-empty">
                      <ShieldCheck size={24} />
                      <div>
                        <strong>
                          {loading
                            ? "Buscando atualizações…"
                            : "Nenhum incidente registrado"}
                        </strong>
                        <p>Os próximos eventos recebidos aparecerão aqui.</p>
                      </div>
                    </div>
                  )}
                </div>
              </section>
              <div className="bottom-callout">
                <span className="callout-icon">
                  <Code2 size={21} />
                </span>
                <div>
                  <strong>Construído para a sua próxima ideia.</strong>
                  <span>
                    Conecte seus serviços via webhook e deixe o LotmhPulse
                    acompanhar o resto.
                  </span>
                </div>
                <button onClick={() => nav("webhooks")}>
                  Conheça os webhooks <ArrowUpRight size={15} />
                </button>
              </div>
            </>
          )}
          <footer>
            <span>
              <Activity size={15} /> LotmhPulse
              <span className="footer-dot">.</span>
              <span className="footer-separator">/</span>Um pouco mais de sinal.
              Um pouco menos de ruído.
            </span>
            <span>
              Feito para devs & curiosos <span className="footer-spark">✳</span>
            </span>
          </footer>
        </main>
      </div>
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              className="close-modal icon-button"
              aria-label="Fechar detalhes"
              onClick={() => setSelected(null)}
            >
              <X size={20} />
            </button>
            <Brand service={selected} />
            <span className="section-kicker">{selected.category}</span>
            <h2 id="service-dialog-title">{selected.name}</h2>
            <p>{selected.description}</p>
            <div
              className={`detail-status ${snapshot(selected.id)?.status || "unknown"}`}
            >
              <span className="tiny-dot" />
              {statusLabels[snapshot(selected.id)?.status || "unknown"]}
            </div>
            <p className="detail-meta">
              {snapshot(selected.id)?.updatedAt
                ? `Última observação: ${new Date(snapshot(selected.id)!.updatedAt!).toLocaleString("pt-BR")}`
                : "Ainda não recebemos dados para este serviço."}
              {mode === "demo" && " • Dados demonstrativos."}
            </p>
            <h3>Atualizações recentes</h3>
            {data?.incidents
              .filter((i) => i.service === selected.id)
              .map((i) => (
                <div className="detail-incident" key={i.id}>
                  <strong>{i.title}</strong>
                  <p>{i.message}</p>
                  <small>{relative(i.updatedAt)}</small>
                </div>
              ))}
            {!data?.incidents.some((i) => i.service === selected.id) && (
              <p className="muted">Nenhum incidente registrado neste painel.</p>
            )}
            <a
              className="button dark full"
              target="_blank"
              rel="noreferrer"
              href={selected.url}
            >
              Abrir status oficial <ExternalLink size={15} />
            </a>
            <button
              className="button secondary full"
              onClick={() => toggleFavorite(selected.id)}
            >
              <Star size={15} />
              {favorites.includes(selected.id)
                ? "Remover dos favoritos"
                : "Adicionar aos favoritos"}
            </button>
          </section>
        </div>
      )}
      {alertOpen && (
        <div className="modal-backdrop" onClick={() => setAlertOpen(false)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="alert-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              autoFocus
              className="close-modal icon-button"
              aria-label="Fechar alertas"
              onClick={() => setAlertOpen(false)}
            >
              <X size={20} />
            </button>
            <span className="integration-icon">
              <Bell size={25} />
            </span>
            <h2 id="alert-title">Fique por dentro.</h2>
            <p>
              Ative um aviso no painel sempre que houver incidentes ativos na
              sua stack.
            </p>
            <div className="alert-option">
              <div>
                <strong>Alertas no painel</strong>
                <p>Um destaque visível enquanto o LotmhPulse estiver aberto.</p>
              </div>
              <button
                role="switch"
                aria-checked={alertSaved}
                aria-label="Ativar alertas no painel"
                className={`toggle ${alertSaved ? "on" : ""}`}
                onClick={() => {
                  setAlertSaved(!alertSaved);
                  localStorage.setItem("pulse-alerts", String(!alertSaved));
                }}
              >
                <span />
              </button>
            </div>
            <p className="muted small-text">
              Preferência salva neste navegador. O painel atualiza
              automaticamente a cada minuto.
            </p>
            <button
              className="button dark full"
              onClick={() => setAlertOpen(false)}
            >
              <Check size={16} />
              Concluir
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
function IncidentRow({
  incident,
  onClick,
}: {
  incident: Incident;
  onClick: () => void;
}) {
  const s = services.find((s) => s.id === incident.service)!;
  return (
    <button className="incident-row" onClick={onClick}>
      <div
        className={`incident-indicator ${incident.status === "operational" ? "resolved" : "ongoing"}`}
      >
        {incident.status === "operational" ? (
          <Check size={17} />
        ) : (
          <Activity size={17} />
        )}
      </div>
      <div className="incident-main">
        <div>
          <strong>{incident.title}</strong>
          <span
            className={`incident-badge ${incident.status === "operational" ? "resolved" : "ongoing"}`}
          >
            {incident.status === "operational" ? "Resolvido" : "Investigando"}
          </span>
        </div>
        <p>
          <Brand service={s} small />
          <span>{s.name}</span>
          <span className="dot-separator">·</span>
          <span>{relative(incident.updatedAt)}</span>
        </p>
      </div>
      <ArrowUpRight size={16} className="incident-arrow" />
    </button>
  );
}
