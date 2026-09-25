import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { EmptyState, LoadingBlock } from "@/components/glam/Cards";
import { ClientAvatar } from "@/components/glam/ClientAvatar";
import { Button } from "@/components/ui/button";
import { useAppointments } from "@/lib/data";
import { addDays, formatDate, formatTime, toISODate, todayISO, whatsappLink } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/reminders")({
  head: () => ({ meta: [{ title: "Rappels — Glam Room" }] }),
  component: Reminders,
});

function Reminders() {
  const { data, isLoading } = useAppointments({ from: todayISO(), to: toISODate(addDays(new Date(), 7)) });
  const list = (data ?? []).filter((a) => a.status === "confirme" || a.status === "en_attente");
  return (
    <AppShell title="Rappels" subtitle="Rendez-vous des 7 prochains jours">
      {isLoading ? <LoadingBlock /> : list.length === 0 ? <EmptyState title="Aucun rappel à envoyer" /> : (
        <div className="space-y-2">
          {list.map((a) => {
            const msg = `Bonjour ${a.client?.full_name ?? ""}, petit rappel de votre rendez-vous chez Glam Room le ${formatDate(a.appointment_date)} à ${formatTime(a.start_time)} (${a.service?.name ?? ""}). À bientôt !`;
            return (
              <div key={a.id} className="surface-card flex items-center gap-3 p-3">
                <ClientAvatar name={a.client?.full_name ?? "?"} path={a.client?.photo_url} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{a.client?.full_name}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(a.appointment_date)} · {formatTime(a.start_time)}</div>
                </div>
                {a.client?.phone ? (
                  <a href={whatsappLink(a.client.phone, msg)} target="_blank" rel="noreferrer"><Button size="sm"><MessageCircle className="size-4" /> WhatsApp</Button></a>
                ) : <span className="text-xs text-muted-foreground">Pas de n°</span>}
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
