import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, MessageCircle, Pencil, XCircle } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { EmptyState, LoadingBlock } from "@/components/glam/Cards";
import { ClientAvatar } from "@/components/glam/ClientAvatar";
import { ConfirmDialog } from "@/components/glam/ConfirmDialog";
import { StatusBadge, TypeBadge } from "@/components/glam/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { hasConflict, useAddPayment, useAppointment, useUpdateAppointment } from "@/lib/data";
import { formatDate, formatMoney, formatTime, todayISO, whatsappLink } from "@/lib/format";
import { STATUS_LABEL, type AppointmentStatus } from "@/lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/appointments/$id")({
  head: () => ({ meta: [{ title: "Rendez-vous — Glam Room" }] }),
  component: AppointmentDetails,
});

function AppointmentDetails() {
  const { id } = Route.useParams();
  const { data: a, isLoading } = useAppointment(id);
  const update = useUpdateAppointment();
  const addPayment = useAddPayment();
  const [editOpen, setEditOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [form, setForm] = useState({ date: "", start: "", end: "", price: 0, deposit: 0, notes: "", status: "confirme" as AppointmentStatus });

  useEffect(() => {
    if (a) setForm({ date: a.appointment_date, start: a.start_time.slice(0, 5), end: a.end_time.slice(0, 5), price: Number(a.price), deposit: Number(a.deposit), notes: a.notes ?? "", status: a.status });
  }, [a, editOpen]);

  if (isLoading) return <AppShell title="Rendez-vous"><LoadingBlock /></AppShell>;
  if (!a) return <AppShell title="Rendez-vous"><EmptyState title="Rendez-vous introuvable" /></AppShell>;

  async function saveEdit() {
    if (form.end <= form.start) return toast.error("L'heure de fin doit être après le début.");
    if (await hasConflict({ appointment_date: form.date, start_time: form.start, end_time: form.end }, id))
      return toast.error("Ce créneau chevauche un autre rendez-vous.");
    await update.mutateAsync({ id, appointment_date: form.date, start_time: form.start, end_time: form.end, price: form.price, deposit: form.deposit, notes: form.notes || null, status: form.status });
    setEditOpen(false);
  }

  const remaining = Math.max(Number(a.price) - Number(a.deposit), 0);
  const client = a.client;

  return (
    <AppShell title="Rendez-vous" subtitle={formatDate(a.appointment_date)}>
      <div className="space-y-4">
        <div className="surface-card flex items-center gap-3 p-4">
          <ClientAvatar name={client?.full_name ?? "?"} path={client?.photo_url} size="lg" />
          <div className="min-w-0 flex-1">
            {client ? <Link to="/clients/$id" params={{ id: client.id }} className="font-display text-xl font-semibold hover:text-primary">{client.full_name}</Link> : "Cliente"}
            <div className="mt-1 flex flex-wrap gap-1.5">{client ? <TypeBadge type={client.type} /> : null}<StatusBadge status={a.status} /></div>
          </div>
          {client?.phone ? (
            <a href={whatsappLink(client.phone, `Bonjour ${client.full_name}, rappel de votre rendez-vous le ${formatDate(a.appointment_date)} à ${formatTime(a.start_time)} chez Glam Room.`)} target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <Button size="icon" variant="outline"><MessageCircle className="size-4" /></Button>
            </a>
          ) : null}
        </div>

        <div className="surface-card grid grid-cols-2 gap-4 p-4 text-sm">
          <Info label="Date" value={formatDate(a.appointment_date)} />
          <Info label="Horaire" value={`${formatTime(a.start_time)} – ${formatTime(a.end_time)}`} />
          <Info label="Service" value={a.service?.name ?? "—"} />
          <Info label="Prix" value={formatMoney(a.price)} />
          <Info label="Acompte versé" value={formatMoney(a.deposit)} />
          <Info label="Reste à payer" value={formatMoney(remaining)} />
          {a.notes ? <div className="col-span-2"><Info label="Notes" value={a.notes} /></div> : null}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil className="size-4" /> Modifier</Button>
          {remaining > 0 ? <Button variant="outline" onClick={() => { setPayAmount(remaining); setPayOpen(true); }}>Encaisser un paiement</Button> : null}
          {a.status !== "termine" && a.status !== "annule" ? (
            <>
              <Button onClick={() => update.mutate({ id, status: "termine" })}><CheckCircle2 className="size-4" /> Marquer terminé</Button>
              <ConfirmDialog
                title="Annuler ce rendez-vous ?"
                description="Le créneau sera libéré. Cette action peut être modifiée plus tard."
                confirmLabel="Annuler le RDV"
                onConfirm={() => update.mutate({ id, status: "annule" })}
                trigger={<Button variant="outline" className="text-destructive"><XCircle className="size-4" /> Annuler</Button>}
              />
            </>
          ) : null}
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-display">Modifier le rendez-vous</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Début</Label><Input type="time" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Fin</Label><Input type="time" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Prix</Label><Input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Acompte</Label><Input type="number" min={0} value={form.deposit} onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Statut</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as AppointmentStatus })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(STATUS_LABEL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          </div>
          <DialogFooter><Button onClick={saveEdit} disabled={update.isPending}>Enregistrer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display">Encaisser un paiement</DialogTitle></DialogHeader>
          <div className="space-y-1.5"><Label>Montant (max {formatMoney(remaining)})</Label><Input type="number" min={1} max={remaining} value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} /></div>
          <DialogFooter>
            <Button disabled={payAmount <= 0 || payAmount > remaining || addPayment.isPending} onClick={async () => {
              await addPayment.mutateAsync({ appointment_id: id, client_id: a.client_id, amount: payAmount, payment_type: payAmount === remaining ? "paiement_complet" : "acompte", payment_date: todayISO() });
              setPayOpen(false);
            }}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><div className="text-xs text-muted-foreground">{label}</div><div className="font-medium whitespace-pre-line">{value}</div></div>;
}
