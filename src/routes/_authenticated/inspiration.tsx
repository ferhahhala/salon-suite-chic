import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ImageOff, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { EmptyState, LoadingBlock } from "@/components/glam/Cards";
import { ConfirmDialog } from "@/components/glam/ConfirmDialog";
import { ImageUploader } from "@/components/glam/ImageUploader";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAddPhoto, useDeletePhoto, useInspirationPhotos } from "@/lib/data";
import { useImageUrl } from "@/lib/storage";
import { PHOTO_CATEGORIES, type InspirationPhoto } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/inspiration")({
  head: () => ({ meta: [{ title: "Galerie d'inspiration — Glam Room" }] }),
  component: Gallery,
});

function Gallery() {
  const { data, isLoading } = useInspirationPhotos();
  const add = useAddPhoto();
  const [cat, setCat] = useState<string>("tous");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", category: "chignons", path: null as string | null });
  const list = (data ?? []).filter((p) => cat === "tous" || p.category === cat);

  return (
    <AppShell title="Galerie d'inspiration" action={<Button size="sm" onClick={() => { setForm({ title: "", category: "chignons", path: null }); setOpen(true); }}><Plus className="size-4" /> Ajouter</Button>}>
      <div className="mb-4 flex flex-wrap gap-2">
        {[{ value: "tous", label: "Tous" }, ...PHOTO_CATEGORIES].map((c) => (
          <button key={c.value} type="button" onClick={() => setCat(c.value)}
            className={cn("rounded-full border px-3 py-1 text-xs", cat === c.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{c.label}</button>
        ))}
      </div>
      {isLoading ? <LoadingBlock /> : list.length === 0 ? <EmptyState title="Aucune photo" description="Ajoutez vos inspirations." /> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{list.map((p) => <PhotoTile key={p.id} photo={p} />)}</div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display">Nouvelle photo</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <ImageUploader folder="inspiration" value={form.path} onChange={(p) => setForm({ ...form, path: p })} />
            <div className="space-y-1.5"><Label>Titre</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Catégorie</Label>
              <div className="flex flex-wrap gap-2">{PHOTO_CATEGORIES.map((c) => (
                <button key={c.value} type="button" onClick={() => setForm({ ...form, category: c.value })}
                  className={cn("rounded-full border px-3 py-1 text-xs", form.category === c.value ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{c.label}</button>
              ))}</div>
            </div>
          </div>
          <DialogFooter>
            <Button disabled={!form.path || add.isPending} onClick={async () => { await add.mutateAsync({ title: form.title || "Inspiration", category: form.category, path: form.path! }); setOpen(false); }}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function PhotoTile({ photo }: { photo: InspirationPhoto }) {
  const { data: url } = useImageUrl(photo.storage_path ?? photo.image_url);
  const del = useDeletePhoto();
  return (
    <div className="surface-card group relative overflow-hidden">
      <div className="aspect-square bg-muted">
        {url ? <img src={url} alt={photo.title ?? ""} className="size-full object-cover" /> : <div className="flex size-full items-center justify-center text-muted-foreground"><ImageOff className="size-6" /></div>}
      </div>
      <div className="flex items-center justify-between gap-2 p-2">
        <span className="truncate text-xs">{photo.title}</span>
        <ConfirmDialog title="Supprimer cette photo ?" confirmLabel="Supprimer" onConfirm={() => del.mutate(photo)}
          trigger={<button type="button" aria-label="Supprimer" className="text-destructive"><Trash2 className="size-4" /></button>} />
      </div>
    </div>
  );
}
