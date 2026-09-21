import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, Crown, Sparkles, Wallet } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import {
  AppointmentCard,
  EmptyState,
  LoadingBlock,
  SectionTitle,
  StatCard,
} from "@/components/glam/Cards";
import { useAppointments, useDashboardStats, useSalonSettings } from "@/lib/data";
import { formatDateLong, formatMoney, todayISO } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Accueil — Glam Room" },
      {
        name: "description",
        content: "Tableau de bord du salon : mariées, invitées, rendez-vous et acomptes.",
      },
      { property: "og:title", content: "Accueil — Glam Room" },
      {
        property: "og:description",
        content: "Tableau de bord du salon Glam Room.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const today = todayISO();
  const stats = useDashboardStats();
  const settings = useSalonSettings();
  const todays = useAppointments({ from: today, to: today });

  return (
    <AppShell
      title={settings.data?.salon_name ?? "Glam Room"}
      subtitle={formatDateLong(today)}
    >
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Mariées"
          value={stats.data?.brides ?? "—"}
          icon={<Crown className="size-4" />}
          tone="rose"
        />
        <StatCard
          label="Invitées"
          value={stats.data?.guests ?? "—"}
          icon={<Sparkles className="size-4" />}
          tone="champagne"
        />
        <StatCard
          label="Rendez-vous aujourd'hui"
          value={stats.data?.todayCount ?? "—"}
          icon={<CalendarCheck className="size-4" />}
          tone="sage"
        />
        <StatCard
          label="Acomptes reçus"
          value={formatMoney(stats.data?.deposits ?? 0)}
          icon={<Wallet className="size-4" />}
          tone="muted"
        />
      </div>

      <section className="mb-6">
        <SectionTitle>Prochain rendez-vous</SectionTitle>
        {stats.isLoading ? (
          <LoadingBlock rows={1} />
        ) : stats.data?.next ? (
          <AppointmentCard appointment={stats.data.next} />
        ) : (
          <EmptyState
            title="Aucun rendez-vous à venir"
            description="Créez un nouveau rendez-vous pour commencer."
          />
        )}
      </section>

      <section>
        <SectionTitle
          action={
            <Link to="/agenda" className="text-xs text-primary">
              Voir l'agenda
            </Link>
          }
        >
          Aujourd'hui
        </SectionTitle>
        {todays.isLoading ? (
          <LoadingBlock />
        ) : todays.isError ? (
          <EmptyState title="Chargement impossible" description="Réessayez plus tard." />
        ) : (todays.data ?? []).length === 0 ? (
          <EmptyState title="Journée libre" description="Aucun rendez-vous aujourd'hui." />
        ) : (
          <div className="space-y-2">
            {todays.data?.map((a) => <AppointmentCard key={a.id} appointment={a} />)}
          </div>
        )}
      </section>
    </AppShell>
  );
}
