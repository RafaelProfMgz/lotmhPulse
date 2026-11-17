"use client";
import { useState, useId, type KeyboardEvent } from "react";
import { dailyHistory } from "@/lib/status-history";
import { statusLabels, type Snapshot } from "@/lib/services";
const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
export default function DailyStatusChart({
  history,
  now,
  range,
  label,
  compact = false,
}: {
  history: Snapshot["history"];
  now: string;
  range: number;
  label: string;
  compact?: boolean;
}) {
  const helpId = useId();
  const days = dailyHistory(history, new Date(now), range);
  const [focused, setFocused] = useState(range - 1);
  const active = Math.min(focused, days.length - 1);
  const describe = (day: (typeof days)[number]) =>
    `${dateFormatter.format(new Date(day.date + "T12:00:00Z"))}: ${day.count ? `${statusLabels[day.status]}, ${day.count} observação(ões)` : "Sem observações"}`;
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
    );
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      next = Math.min(index + 1, buttons.length - 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = Math.max(index - 1, 0);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = buttons.length - 1;
    else return;
    event.preventDefault();
    setFocused(next);
    buttons[next]?.focus();
  }
  return (
    <div
      className={compact ? "ps-component-bars" : "ps-daily-bars"}
      role="group"
      aria-label={`${label}: histórico de ${range} dias`}
      aria-describedby={helpId}
      onKeyDown={navigate}
    >
      <span className="sr-only" id={helpId}>
        Use as setas para navegar pelos dias. Home vai para o primeiro dia e End
        para o último.
      </span>
      {days.map((day, index) => (
        <button
          type="button"
          key={day.date}
          tabIndex={index === active ? 0 : -1}
          className={`ps-day ps-${day.status}`}
          aria-label={describe(day)}
          title={describe(day)}
          onFocus={() => setFocused(index)}
        >
          <span className="ps-day-tooltip" aria-hidden="true">
            {describe(day)}
          </span>
        </button>
      ))}
    </div>
  );
}
