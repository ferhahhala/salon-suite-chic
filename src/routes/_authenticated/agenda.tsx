import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { AppointmentCard, EmptyState, LoadingBlock } from "@/components/glam/Cards";
import { Button } from "@/components/ui/button";
import { useAppointments } from "@/lib/data";
import {
  addDays,
  formatDateLong,
  formatDate,
  startOfWeek,
  toISODate,
  todayISO,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ClientType } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda — Glam Room" },
      {
        name: "description",
        content: "Planning jour et semaine des rendez-vous du salon Glam Room.",
      },
      { property: "og:title", content: "Agenda — Glam Room" },
      {
        property: "og:description",
        content: "Planning jour et semaine des rendez-vous.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Agenda,
});

type View = "jour" | "semaine";
type Filter = "tous" | ClientType;

export function Agenda() {
  const [view, setView] = useState<View>("jour");
  const [filter, setFilter] = useState<Filter>("tous");
  const [cursor, setCursor] = useState<Date>(new Date());

  const from = view === "jour" ? toISODate(cursor) : toISODate(startOfWeek(cursor));
  const to =
    view === "jour" ? from : toISODate(addDays(startOfWeek(cursor), 6));

  const { data, isLoading, isError } = useAppointments({ from, to });
  const list = (data ?? []).filter(
    (a) => filter === "tous" || a.client?.type === filter,
  );

  const days = view === "jour" ? [from] : Array.from({ length: 7 }, (_, i) =>
    toISODate(addDays(startOfWeek(cursor), i)),
  );

  return (
    <AppShell
      title="Agenda"
      subtitle={
        view === "jour"
          ? formatDateLong(cursor)
          : `${formatDate(from)} → ${formatDate(to)}`
      }
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Précédent"
          onClick={() => setCursor(addDays(cursor, view === "jour" ? -1 : -7))}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setCursor(new Date())}>
          Aujourd'hui
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Suivant"
          onClick={() => setCursor(addDays(cursor, view === "jour" ? 1 : 7))}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div className="mb-3 flex gap-2">
        {(["jour", "semaine"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={cn(
              "flex-1 rounded-2xl border px-3 py-2 text-sm capitalize transition-colors",
              view === v
                ? "border-primary bg-blush text-primary"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto">
        {(
          [
            { v: "tous", l: "Tous" },
            { v: "mariee", l: "Mariées" },
            { v: "invitee", l: "Invitées" },
          ] as const
        ).map(({ v, l }) => (
          <button
            key={v}
            type="button"
            onClick={() => setFilter(v)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs whitespace-nowrap transition-colors",
              filter === v
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            {l}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingBlock />
      ) : isError ? (
        <EmptyState title="Chargement impossible" description="Réessayez plus tard." />
      ) : list.length === 0 ? (
        <EmptyState
          title="Aucun rendez-vous"
          description="Rien de prévu sur cette période."
        />
      ) : (
        <div className="space-y-5">
          {days.map((day) => {
            const dayList = list.filter((a) => a.appointment_date === day);
            if (dayList.length === 0) return null;
            return (
              <div key={day}>
                <p
                  className={cn(
                    "section-label mb-2",
                    day === todayISO() && "text-primary",
                  )}
                >
                  {formatDateLong(day)}
                </p>
                <div className="space-y-2">
                  {dayList.map((a) => (
                    <AppointmentCard key={a.id} appointment={a} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
