import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "@/components/glam/ImageUploader";
import { useSaveClient } from "@/lib/data";
import { cn } from "@/lib/utils";
import type { Client, ClientType } from "@/lib/types";

export function ClientFormDialog({
  open,
  onOpenChange,
  client,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  client?: Client | undefined;
  onSaved?: ((id: string) => void) | undefined;
}) {
  const save = useSaveClient();
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    type: "invitee" as ClientType,
    wedding_date: "",
    trial_date: "",
    wedding_location: "",
    guest_count: "",
    notes: "",
    photo_url: null as string | null,
  });

  useEffect(() => {
    if (!open) return;
    setForm({
      full_name: client?.full_name ?? "",
      phone: client?.phone ?? "",
      type: client?.type ?? "invitee",
      wedding_date: client?.wedding_date ?? "",
      trial_date: client?.trial_date ? client.trial_date.slice(0, 16) : "",
      wedding_location: client?.wedding_location ?? "",
      guest_count: client?.guest_count != null ? String(client.guest_count) : "",
      notes: client?.notes ?? "",
      photo_url: client?.photo_url ?? null,
    });
  }, [open, client]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...(client?.id ? { id: client.id } : {}),
      full_name: form.full_name.trim(),
      phone: form.phone.trim() || null,
      type: form.type,
      photo_url: form.photo_url,
      notes: form.notes.trim() || null,
      wedding_date: form.type === "mariee" && form.wedding_date ? form.wedding_date : null,
      trial_date:
        form.type === "mariee" && form.trial_date
          ? new Date(form.trial_date).toISOString()
          : null,
      wedding_location:
        form.type === "mariee" ? form.wedding_location.trim() || null : null,
      guest_count:
        form.type === "mariee" && form.guest_count ? Number(form.guest_count) : null,
    };
    const saved = await save.mutateAsync(payload);
    onOpenChange(false);
    if (saved && !client?.id && onSaved) onSaved(saved.id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            {client ? "Modifier la cliente" : "Nouvelle cliente"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <ImageUploader
            round
            folder="clients"
            value={form.photo_url}
            onChange={(p) => setForm((f) => ({ ...f, photo_url: p }))}
            label="Photo"
          />

          <div className="space-y-1.5">
            <Label htmlFor="name">Nom complet *</Label>
            <Input
              id="name"
              required
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+213 6.. .. .. .."
            />
          </div>

          <div className="space-y-1.5">
            <Label>Type de cliente</Label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { v: "mariee", l: "Mariée" },
                  { v: "invitee", l: "Invitée" },
                ] as const
              ).map(({ v, l }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type: v }))}
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-sm transition-colors",
                    form.type === v
                      ? "border-primary bg-blush text-primary"
                      : "border-border bg-card text-muted-foreground",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {form.type === "mariee" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="wd">Date du mariage</Label>
                <Input
                  id="wd"
                  type="date"
                  value={form.wedding_date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, wedding_date: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="td">Essai</Label>
                <Input
                  id="td"
                  type="datetime-local"
                  value={form.trial_date}
                  onChange={(e) => setForm((f) => ({ ...f, trial_date: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="loc">Lieu</Label>
                <Input
                  id="loc"
                  value={form.wedding_location}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, wedding_location: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gc">Nombre de personnes</Label>
                <Input
                  id="gc"
                  type="number"
                  min={0}
                  value={form.guest_count}
                  onChange={(e) => setForm((f) => ({ ...f, guest_count: e.target.value }))}
                />
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={save.isPending}>
              Enregistrer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
