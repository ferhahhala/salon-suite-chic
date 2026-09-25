import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MessageCircle, Pencil, Trash2 } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { AppointmentCard, EmptyState, LoadingBlock, PaymentCard, SectionTitle } from "@/components/glam/Cards";
import { ClientAvatar } from "@/components/glam/ClientAvatar";
import { ClientFormDialog } from "@/components/glam/ClientFormDialog";
import { ConfirmDialog } from "@/components/glam/ConfirmDialog";
import { TypeBadge } from "@/components/glam/StatusBadge";
import { Button } from "@/components/ui/button";
import { useClient, useClientAppointments, useDeleteClient, usePayments } from "@/lib/data";
import { formatDate, formatDateTime, formatMoney, todayISO, whatsappLink } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/clients/$id")({
  head: () => ({ meta: [{ title: "Fiche cliente — Glam Room" }] }),
  component: ClientProfile,
});

function ClientProfile() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: c, isLoading } = useClient(id);
  const appts = useClientAppointments(id);
  const payments = usePayments();
  const del = useDeleteClient();
  const [edit, setEdit] = useState(false);

  if (isLoading) return <AppShell title="Cliente"><LoadingBlock /></AppShell>;
  if (!c) return <AppShell title="Cliente"><EmptyState title="Cliente introuvable" /></AppShell>;

  const list = appts.data ?? [];
  const today = todayISO();
  const past = list.filter((a) => a.appointment_date < today);
  const upcoming = list.filter((a) => a.appointment_date >= today);
  const myPayments = (payments.data ?? []).filter((p) => p.client_id === id);
  const services = [...new Set(list.map((a) => a.service?.name).filter(Boolean))];
  const totalPaid = myPayments.reduce((s, p) => s + Number(p.amount), 0);

  return (
    <AppShell title={c.full_name} subtitle={c.type === "mariee" ? "Mariée" : "Invitée"}
      action={<Button size="sm" variant="outline" onClick={() => setEdit(true)}><Pencil className="size-4" /> Modifier</Button>}>
      <div className="space-y-5">
        <div className="surface-card flex items-center gap-4 p-4">
          <ClientAvatar name={c.full_name} path={c.photo_url} size="lg" />
          <div className="min-w-0 flex-1">
            <TypeBadge type={c.type} />
            <p className="mt-1 text-sm text-muted-foreground">{c.phone ?? "Pas de téléphone"}</p>
          </div>
          {c.phone ? <a href={whatsappLink(c.phone, `Bonjour ${c.full_name}, `)} target="_blank" rel="noreferrer"><Button size="icon" variant="outline" aria-label="WhatsApp"><MessageCircle className="size-4" /></Button></a> : null}
        </div>

        <div className="surface-card grid grid-cols-2 gap-4 p-4 text-sm">
          {c.type === "mariee" ? (
            <>
              <Info label="Date du mariage" value={formatDate(c.wedding_date)} />
              <Info label="Essai" value={c.trial_date ? formatDateTime(c.trial_date) : "—"} />
              <Info label="Lieu" value={c.wedding_location ?? "—"} />
              <Info label="Personnes" value={c.guest_count != null ? String(c.guest_count) : "—"} />
            </>
          ) : (
            <Info label="Dernier rendez-vous" value={past[0] ? formatDate(past[0].appointment_date) : "—"} />
          )}
          <Info label="Total payé" value={formatMoney(totalPaid)} />
          <div className="col-span-2"><Info label="Services habituels" value={services.join(", ") || "—"} /></div>
          <div className="col-span-2"><Info label="Notes" value={c.notes ?? "—"} /></div>
        </div>

        <section>
          <SectionTitle>À venir</SectionTitle>
          {appts.isLoading ? <LoadingBlock rows={1} /> : upcoming.length ? <div className="space-y-2">{upcoming.map((a) => <AppointmentCard key={a.id} appointment={a} />)}</div> : <EmptyState title="Aucun rendez-vous à venir" />}
        </section>
        <section>
          <SectionTitle>Historique</SectionTitle>
          {past.length ? <div className="space-y-2">{past.map((a) => <AppointmentCard key={a.id} appointment={a} />)}</div> : <EmptyState title="Aucun historique" />}
        </section>
        <section>
          <SectionTitle>Paiements</SectionTitle>
          {myPayments.length ? <div className="space-y-2">{myPayments.map((p) => <PaymentCard key={p.id} payment={p} />)}</div> : <EmptyState title="Aucun paiement" />}
        </section>

        <ConfirmDialog
          title="Supprimer cette cliente ?"
          description="Ses rendez-vous et paiements seront aussi supprimés. Action irréversible."
          confirmLabel="Supprimer"
          onConfirm={async () => { await del.mutateAsync(id); navigate({ to: "/clients" }); }}
          trigger={<Button variant="ghost" className="w-full text-destructive"><Trash2 className="size-4" /> Supprimer la cliente</Button>}
        />
      </div>
      <ClientFormDialog open={edit} onOpenChange={setEdit} client={c} />
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><div className="text-xs text-muted-foreground">{label}</div><div className="font-medium whitespace-pre-line">{value}</div></div>;
}
