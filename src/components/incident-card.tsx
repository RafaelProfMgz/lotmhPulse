"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Incident } from "@/lib/services";
import IncidentTimeline from "@/components/incident-timeline";
export default function IncidentCard({ incident }: { incident: Incident }) {
  const [open, setOpen] = useState(false);
  const date = incident.sourceCreatedAt || incident.createdAt;
  return (
    <article className="ps-past-incident" id={`incident-${incident.id}`}>
      <time dateTime={date}>
        {new Intl.DateTimeFormat("pt-BR", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(date))}
      </time>
      <details
        open={open}
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <summary>
          <span>{incident.title}</span>
          <span className="ps-resolved">
            Resolvido
            <ChevronDown size={14} aria-hidden="true" />
          </span>
        </summary>
        {open && (
          <div className="ps-past-body">
            <IncidentTimeline incident={incident} />
          </div>
        )}
      </details>
    </article>
  );
}
