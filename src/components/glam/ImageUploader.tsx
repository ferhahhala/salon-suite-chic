import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { uploadImage, useImageUrl, removeImage } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function ImageUploader({
  value,
  onChange,
  folder,
  label = "Ajouter une photo",
  className,
  round = false,
}: {
  value: string | null | undefined;
  onChange: (path: string | null) => void;
  folder: string;
  label?: string;
  className?: string;
  round?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const { data: url } = useImageUrl(value);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choisissez un fichier image.");
      return;
    }
    setBusy(true);
    try {
      const path = await uploadImage(file, folder);
      if (value) await removeImage(value);
      onChange(path);
    } catch {
      toast.error("Échec de l'envoi de l'image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex size-20 items-center justify-center overflow-hidden border border-dashed border-border bg-muted text-muted-foreground transition-colors hover:bg-secondary",
          round ? "rounded-full" : "rounded-xl",
        )}
      >
        {busy ? (
          <Loader2 className="size-5 animate-spin" />
        ) : url ? (
          <img src={url} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-5" />
        )}
      </button>
      <div className="flex flex-col gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          {value ? "Remplacer" : label}
        </Button>
        {value ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={async () => {
              await removeImage(value);
              onChange(null);
            }}
          >
            <Trash2 className="mr-1 size-3.5" /> Supprimer
          </Button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
