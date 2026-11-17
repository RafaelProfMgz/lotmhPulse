"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import {
  statusLabels,
  type ServiceComponent,
  type Status,
} from "@/lib/services";
import DailyStatusChart from "@/components/daily-status-chart";

export default function ComponentStatusList({
  components,
  now,
}: {
  components: ServiceComponent[];
  now: string;
}) {
  const [query, setQuery] = useState("");
  const [onlyIssues, setOnlyIssues] = useState(false);
  const [range, setRange] = useState(30);
  const [expanded, setExpanded] = useState<string[]>([]);
  const state = (item: ServiceComponent): Status =>
    Date.now() - Date.parse(item.updatedAt) > 900000 ? "unknown" : item.status;
  const children = (id: string) =>
    components
      .filter((item) => item.groupId === id)
      .sort((a, b) => a.position - b.position);
  const match = (item: ServiceComponent) =>
    item.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()) &&
    (!onlyIssues || !["operational", "unknown"].includes(state(item)));
  // Keep ancestors visible so matching regions and products retain their context.
  const visibleIds = new Set(components.filter(match).map((item) => item.id));
  for (const item of components) {
    if (!visibleIds.has(item.id)) continue;
    let parent = item.groupId;
    const seen = new Set<string>();
    while (parent && !seen.has(parent)) {
      seen.add(parent);
      visibleIds.add(parent);
      parent = components.find((item) => item.id === parent)?.groupId || null;
    }
  }
  const roots = components
    .filter(
      (item) =>
        !item.groupId ||
        !components.some((parent) => parent.id === item.groupId),
    )
    .sort((a, b) => a.position - b.position);
  const label = (item: ServiceComponent) => (
    <span className={`ps-status ps-${state(item)}`}>
      <i />
      {statusLabels[state(item)]}
    </span>
  );
  const render = (item: ServiceComponent, depth = 0): React.ReactNode => {
    if (!visibleIds.has(item.id) || depth > 8) return null;
    const descendants = children(item.id).filter((child) =>
      visibleIds.has(child.id),
    );
    if (descendants.length) {
      const open = Boolean(query) || onlyIssues || expanded.includes(item.id);
      return (
        <details
          className="ps-component-group"
          key={item.id}
          open={open}
          onToggle={(event) => {
            const isOpen = event.currentTarget.open;
            setExpanded((current) =>
              isOpen
                ? current.includes(item.id)
                  ? current
                  : [...current, item.id]
                : current.filter((id) => id !== item.id),
            );
          }}
        >
          <summary>
            <span>
              {item.name}
              <ChevronDown size={15} />
            </span>
            {label(item)}
          </summary>
          {open && (
            <div className="ps-component-children">
              {descendants.map((child) => render(child, depth + 1))}
            </div>
          )}
        </details>
      );
    }
    return (
      <div className="ps-component-row ps-component-with-history" key={item.id}>
        <div className="ps-component-row-heading">
          <span>{item.name}</span>
          {label(item)}
        </div>
        <DailyStatusChart
          history={item.history || []}
          now={now}
          range={range}
          label={item.name}
          compact
        />
      </div>
    );
  };
  return (
    <section className="ps-components-section">
      <div className="ps-section-heading">
        <h2>Sistemas e componentes</h2>
        <label className="ps-range">
          <span className="sr-only">Período dos componentes</span>
          <select
            aria-label="Período dos componentes"
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
          >
            <option value={30}>30 dias</option>
            <option value={7}>7 dias</option>
          </select>
          <ChevronDown size={13} />
        </label>
      </div>
      <div className="ps-component-controls">
        <label className="ps-search">
          <Search size={15} />
          <input
            type="search"
            aria-label="Buscar componente ou região"
            placeholder="Buscar componente ou região"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <button
          className={`ps-issues-filter ${onlyIssues ? "selected" : ""}`}
          aria-pressed={onlyIssues}
          onClick={() => setOnlyIssues(!onlyIssues)}
        >
          Com incidentes
        </button>
      </div>
      <span className="sr-only" role="status">
        {visibleIds.size} resultados
      </span>
      <div className="ps-components">
        {roots.map((item) => render(item))}
        {!visibleIds.size && (
          <div className="ps-component-empty" role="status">
            Nenhum componente encontrado.
          </div>
        )}
      </div>
      <div className="ps-history-axis ps-component-axis">
        <span>{range} dias atrás</span>
        <span>Hoje</span>
      </div>
      <p className="ps-note">
        Cinza: sem observações. Cada barra mostra o pior estado observado no dia
        (UTC).
      </p>
    </section>
  );
}
