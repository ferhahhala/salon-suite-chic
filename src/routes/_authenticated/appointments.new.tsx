import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, ChevronLeft, Crown, Search, Sparkles, UserPlus } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { ServiceCard, EmptyState, LoadingBlock } from "@/components/glam/Cards";
import { ClientAvatar } from "@/components/glam/ClientAvatar";
import { ClientFormDialog } from "@/components/glam/ClientFormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { hasConflict, useClients, useCreateAppointment, useServices } from "@/lib/data";
import { addMinutesToTime, formatDate, formatMoney, formatTime, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ClientType } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/appointments/new")({
  head: () => ({ meta: [{ title: "Nouveau rendez-vous — Glam Room" }] }),
  component: NewAppointment,
});

const STEPS = ["Type", "Cliente", "Date", "Service", "Prix", "Notes"];

function NewAppointment() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [type, setType] = useState<ClientType | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState("10:00");
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [price, setPrice] = useState(0);
  const [deposit, setDeposit] = useState(0);
  const [notes, setNotes] = useState("");
  const [conflict, setConflict] = useState(false);

  const clients = useClients();
  const services = useServices(true);
  const create = useCreateAppointment();

  const service = services.data?.find((s) => s.id === serviceId);
  const client = clients.data?.find((c) => c.id === clientId);
  const endTime = service ? addMinutesToTime(time, service.duration_minutes) : time;
  const filtered = useMemo(
    () =>
      (clients.data ?? []).filter(
        (c) => c.type === type && c.full_name.toLowerCase().includes(search.toLowerCase()),
      ),
    [clients.data, type, search],
  );

  const canNext = [
    !!type,
    !!clientId,
    !!date && !!time && !conflict,
    !!serviceId,
    price > 0 && deposit >= 0 && deposit <= price,
    true,
  ][step];

  async function next() {
    if (step === 2) {
      const dur = service?.duration_minutes ?? 30;
      const c = await hasConflict({ appointment_date: date, start_time: time, end_time: addMinutesToTime(time, dur) });
      setConflict(c);
      if (c) return;
    }
    if (step === 3 && service) {
      if (await hasConflict({ appointment_date: date, start_time: time, end_time: endTime })) {
        setConflict(true);
        setStep(2);
        return;
      }
    }
    setStep((s) => s + 1);
  }

  async function submit() {
    if (!clientId || !serviceId) return;
    const res = await create.mutateAsync({
      client_id: clientId,
      service_id: serviceId,
      appointment_date: date,
      start_time: time,
      end_time: endTime,
      price,
      deposit,
      notes: notes.trim() || null,
      status: "confirme",
    });
    navigate({ to: "/appointments/$id", params: { id: res.id } });
  }

  return (
    <AppShell title="Nouveau rendez-vous" subtitle={`Étape ${step + 1} sur 6 — ${STEPS[step]}`} hideNewButton>
      <div className="mb-5 flex gap-1.5">
        {STEPS.map((s, i) => (
          <div key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
        ))}
      </div>

      {step === 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            { v: "mariee", label: "Mariée", desc: "Coiffure de mariage, essai…", Icon: Crown },
            { v: "invitee", label: "Invitée", desc: "Brushing, chignon, mise en beauté", Icon: Sparkles },
          ] as const).map(({ v, label, desc, Icon }) => (
            <button
              key={v}
              type="button"
              onClick={() => { setType(v); setClientId(null); }}
              className={cn("surface-card flex flex-col items-start gap-2 p-5 text-left", type === v && "border-primary ring-2 ring-primary/30")}
            >
              <Icon className="size-6 text-primary" />
              <span className="font-display text-xl font-semibold">{label}</span>
              <span className="text-xs text-muted-foreground">{desc}</span>
            </button>
          ))}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Rechercher une cliente" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Button variant="outline" onClick={() => setNewOpen(true)}><UserPlus className="size-4" /> Nouvelle</Button>
          </div>
          {clients.isLoading ? <LoadingBlock /> : filtered.length === 0 ? (
            <EmptyState title="Aucune cliente trouvée" description="Créez une nouvelle cliente." />
          ) : (
            filtered.map((c) => (
              <button key={c.id} type="button" onClick={() => setClientId(c.id)}
                className={cn("surface-card flex w-full items-center gap-3 p-3 text-left", clientId === c.id && "border-primary ring-2 ring-primary/30")}>
                <ClientAvatar name={c.full_name} path={c.photo_url} />
                <div className="min-w-0 flex-1"><div className="truncate font-medium">{c.full_name}</div><div className="text-xs text-muted-foreground">{c.phone ?? "—"}</div></div>
                {clientId === c.id ? <Check className="size-4 text-primary" /> : null}
              </button>
            ))
          )}
          <ClientFormDialog
            open={newOpen}
            onOpenChange={setNewOpen}
            client={type ? ({ type } as never) : undefined}
            onSaved={(id) => setClientId(id)}
          />
        </div>
      )}

      {step === 2 && (
        <div className="surface-card space-y-4 p-5">
          <div className="space-y-1.5"><Label>Date</Label><Input type="date" min={todayISO()} value={date} onChange={(e) => { setDate(e.target.value); setConflict(false); }} /></div>
          <div className="space-y-1.5"><Label>Heure de début</Label><Input type="time" step={900} value={time} onChange={(e) => { setTime(e.target.value); setConflict(false); }} /></div>
          {conflict ? <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Ce créneau chevauche un autre rendez-vous. Choisissez une autre heure.</p> : null}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-2">
          {services.isLoading ? <LoadingBlock /> : (services.data ?? []).length === 0 ? (
            <EmptyState title="Aucun service actif" description="Ajoutez des services dans Paramètres." />
          ) : services.data!.map((s) => (
            <ServiceCard key={s.id} service={s} selected={serviceId === s.id}
              onClick={() => { setServiceId(s.id); setPrice(Number(s.price)); }} />
          ))}
        </div>
      )}

      {step === 4 && (
        <div className="surface-card space-y-4 p-5">
          <div className="space-y-1.5"><Label>Prix (DA)</Label><Input type="number" min={0} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} /></div>
          <div className="space-y-1.5"><Label>Acompte (DA)</Label><Input type="number" min={0} max={price} value={deposit} onChange={(e) => setDeposit(Math.max(0, Number(e.target.value)))} /></div>
          {deposit > price ? <p className="text-sm text-destructive">L'acompte ne peut pas dépasser le prix.</p> : null}
          <div className="flex justify-between rounded-xl bg-blush p-3"><span className="text-sm">Reste à payer</span><span className="font-display text-lg font-semibold">{formatMoney(Math.max(price - deposit, 0))}</span></div>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <div className="surface-card space-y-1.5 p-5"><Label>Notes</Label><Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Préférences, allergies, inspiration…" /></div>
          <div className="surface-card space-y-1 p-5 text-sm">
            <p className="section-label mb-2">Récapitulatif</p>
            <p><b>{client?.full_name}</b></p>
            <p>{formatDate(date)} · {formatTime(time)} – {formatTime(endTime)}</p>
            <p>{service?.name}</p>
            <p>Prix {formatMoney(price)} · Acompte {formatMoney(deposit)} · Reste {formatMoney(price - deposit)}</p>
          </div>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Button variant="outline" onClick={() => (step === 0 ? navigate({ to: "/agenda" }) : setStep(step - 1))}>
          <ChevronLeft className="size-4" /> {step === 0 ? "Annuler" : "Retour"}
        </Button>
        {step < 5 ? (
          <Button className="flex-1" disabled={!canNext} onClick={next}>Continuer</Button>
        ) : (
          <Button className="flex-1" disabled={create.isPending} onClick={submit}>
            {create.isPending ? "Enregistrement…" : "Créer le rendez-vous"}
          </Button>
        )}
      </div>
    </AppShell>
  );
}
