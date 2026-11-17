"use client";
import { useState } from "react";
import type { Incident } from "@/lib/services";
const labels: Record<string, string> = {
  investigating: "Investigando",
  identified: "Identificado",
  monitoring: "Monitorando",
  resolved: "Resolvido",
  postmortem: "Análise do incidente",
  scheduled: "Agendado",
  in_progress: "Em manutenção",
  verifying: "Verificando",
  completed: "Concluído",
  update: "Atualização",
};
const format = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(date));
export default function IncidentTimeline({ incident }: { incident: Incident }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const updates = incident.updates || [];
  if (!updates.length)
    return (
      <div className="ps-timeline-fallback">
        <p>{incident.message}</p>
        <time dateTime={incident.sourceUpdatedAt || incident.updatedAt}>
          {format(incident.sourceUpdatedAt || incident.updatedAt)} UTC
        </time>
      </div>
    );
  const render = (items: typeof updates) => (
    <ol className="ps-timeline">
      {items.map((update) => (
        <li key={update.id}>
          <div>
            <strong>{labels[update.stage] || "Atualização"}</strong>
            <time dateTime={update.at}>{format(update.at)} UTC</time>
          </div>
          <p>{update.message}</p>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      {render(updates.slice(0, 3))}
      {updates.length > 3 && (
        <details
          className="ps-timeline-more"
          open={moreOpen}
          onToggle={(event) => setMoreOpen(event.currentTarget.open)}
        >
          <summary>
            Mais {updates.length - 3} atualizações
            <Chevron />
          </summary>
          {moreOpen && render(updates.slice(3))}
        </details>
      )}
    </>
  );
}
function Chevron() {
  return <span aria-hidden="true">⌄</span>;
}
