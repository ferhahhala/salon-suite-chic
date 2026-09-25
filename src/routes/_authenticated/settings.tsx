import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { LoadingBlock, SectionTitle, ServiceCard } from "@/components/glam/Cards";
import { ConfirmDialog } from "@/components/glam/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useBusinessHours, useDeleteService, useSalonSettings, useSaveHour, useSaveService, useSaveSettings, useServices } from "@/lib/data";
import { DAY_LABELS } from "@/lib/format";
import type { Service } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Paramètres — Glam Room" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const settings = useSalonSettings();
  const saveSettings = useSaveSettings();
  const services = useServices();
  const saveService = useSaveService();
  const delService = useDeleteService();
  const hours = useBusinessHours();
  const saveHour = useSaveHour();
  const [info, setInfo] = useState({ salon_name: "", phone: "", address: "", instagram: "" });
  const [svc, setSvc] = useState<Partial<Service> | null>(null);

  useEffect(() => {
    const s = settings.data;
    if (s) setInfo({ salon_name: s.salon_name, phone: s.phone ?? "", address: s.address ?? "", instagram: s.instagram ?? "" });
  }, [settings.data]);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <AppShell title="Paramètres">
      <div className="space-y-6">
        <section>
          <SectionTitle>Informations du salon</SectionTitle>
          {settings.isLoading ? <LoadingBlock rows={1} /> : (
            <form className="surface-card space-y-3 p-4" onSubmit={(e) => { e.preventDefault(); if (settings.data) saveSettings.mutate({ id: settings.data.id, ...info }); }}>
              {([["salon_name", "Nom du salon"], ["phone", "Téléphone"], ["address", "Adresse"], ["instagram", "Instagram"]] as const).map(([k, l]) => (
                <div key={k} className="space-y-1.5"><Label>{l}</Label><Input value={info[k]} required={k === "salon_name"} onChange={(e) => setInfo({ ...info, [k]: e.target.value })} /></div>
              ))}
              <Button type="submit" disabled={saveSettings.isPending}>Enregistrer</Button>
            </form>
          )}
        </section>

        <section>
          <SectionTitle action={<Button size="sm" variant="outline" onClick={() => setSvc({ name: "", price: 0, duration_minutes: 60, active: true })}><Plus className="size-4" /> Ajouter</Button>}>Services</SectionTitle>
          {services.isLoading ? <LoadingBlock /> : (
            <div className="space-y-2">
              {(services.data ?? []).map((s) => (
                <ServiceCard key={s.id} service={s} actions={
                  <div className="flex items-center gap-1">
                    <Switch checked={s.active} onCheckedChange={(v) => saveService.mutate({ id: s.id, name: s.name, active: v })} aria-label="Actif" />
                    <Button size="icon" variant="ghost" onClick={() => setSvc(s)} aria-label="Modifier"><Pencil className="size-4" /></Button>
                    <ConfirmDialog title="Supprimer ce service ?" confirmLabel="Supprimer" onConfirm={() => delService.mutate(s.id)}
                      trigger={<Button size="icon" variant="ghost" className="text-destructive" aria-label="Supprimer"><Trash2 className="size-4" /></Button>} />
                  </div>
                } />
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionTitle>Horaires</SectionTitle>
          <div className="surface-card divide-y divide-border">
            {(hours.data ?? []).map((h) => (
              <div key={h.id} className="flex flex-wrap items-center gap-3 p-3">
                <span className="w-24 text-sm font-medium">{DAY_LABELS[h.day_of_week]}</span>
                <Switch checked={h.is_open} onCheckedChange={(v) => saveHour.mutate({ id: h.id, is_open: v })} />
                {h.is_open ? (
                  <div className="flex items-center gap-2">
                    <Input type="time" className="w-28" defaultValue={h.opening_time.slice(0, 5)} onBlur={(e) => saveHour.mutate({ id: h.id, opening_time: e.target.value })} />
                    <span>–</span>
                    <Input type="time" className="w-28" defaultValue={h.closing_time.slice(0, 5)} onBlur={(e) => saveHour.mutate({ id: h.id, closing_time: e.target.value })} />
                  </div>
                ) : <span className="text-xs text-muted-foreground">Fermé</span>}
              </div>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle>Notifications</SectionTitle>
          <div className="surface-card flex items-center justify-between p-4">
            <span className="text-sm">Rappels de rendez-vous</span>
            <Switch checked={settings.data?.reminders_enabled ?? false} onCheckedChange={(v) => settings.data && saveSettings.mutate({ id: settings.data.id, reminders_enabled: v })} />
          </div>
        </section>

        <ConfirmDialog title="Se déconnecter ?" confirmLabel="Déconnexion" onConfirm={signOut}
          trigger={<Button variant="outline" className="w-full"><LogOut className="size-4" /> Déconnexion</Button>} />
      </div>

      <Dialog open={!!svc} onOpenChange={(o) => !o && setSvc(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display">{svc?.id ? "Modifier le service" : "Nouveau service"}</DialogTitle></DialogHeader>
          {svc ? (
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Nom</Label><Input value={svc.name ?? ""} onChange={(e) => setSvc({ ...svc, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Prix (DA)</Label><Input type="number" min={0} value={svc.price ?? 0} onChange={(e) => setSvc({ ...svc, price: Number(e.target.value) })} /></div>
                <div className="space-y-1.5"><Label>Durée (min)</Label><Input type="number" min={5} step={5} value={svc.duration_minutes ?? 60} onChange={(e) => setSvc({ ...svc, duration_minutes: Number(e.target.value) })} /></div>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button disabled={!svc?.name?.trim() || saveService.isPending} onClick={async () => {
              if (!svc?.name) return;
              await saveService.mutateAsync({ id: svc.id, name: svc.name.trim(), price: svc.price ?? 0, duration_minutes: svc.duration_minutes ?? 60, active: svc.active ?? true } as Partial<Service> & { name: string });
              setSvc(null);
            }}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
