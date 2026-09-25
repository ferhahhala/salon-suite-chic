import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/glam/AppShell";
import { EmptyState, LoadingBlock, PaymentCard, SectionTitle, StatCard } from "@/components/glam/Cards";
import { useAppointments, usePayments } from "@/lib/data";
import { formatMoney, todayISO } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/payments")({
  head: () => ({ meta: [{ title: "Paiements — Glam Room" }] }),
  component: PaymentsPage,
});

function PaymentsPage() {
  const { data, isLoading, error } = usePayments();
  const appts = useAppointments();
  const today = todayISO();
  const list = data ?? [];
  const todayTotal = list.filter((p) => p.payment_date === today).reduce((s, p) => s + Number(p.amount), 0);
  const deposits = list.filter((p) => p.payment_type === "acompte").reduce((s, p) => s + Number(p.amount), 0);
  const outstanding = (appts.data ?? []).filter((a) => a.status !== "annule" && a.status !== "no_show").reduce((s, a) => s + Number(a.remaining ?? 0), 0);

  return (
    <AppShell title="Paiements">
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Aujourd'hui" value={formatMoney(todayTotal)} />
        <StatCard label="Acomptes reçus" value={formatMoney(deposits)} tone="champagne" />
        <StatCard label="Reste à encaisser" value={formatMoney(outstanding)} tone="sage" />
      </div>
      <SectionTitle>Historique</SectionTitle>
      {isLoading ? <LoadingBlock /> : error ? <EmptyState title="Impossible de charger les paiements." /> : list.length === 0 ? (
        <EmptyState title="Aucun paiement" description="Les acomptes apparaîtront ici." />
      ) : <div className="space-y-2">{list.map((p) => <PaymentCard key={p.id} payment={p} />)}</div>}
    </AppShell>
  );
}
