import { cn } from "@/lib/utils";
import { STATUS_LABEL, type AppointmentStatus, type ClientType } from "@/lib/types";

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  en_attente: "bg-accent text-accent-foreground border-accent",
  confirme: "bg-sage text-sage-foreground border-sage",
  en_cours: "bg-secondary text-secondary-foreground border-secondary",
  termine: "bg-muted text-muted-foreground border-border",
  annule: "bg-destructive/10 text-destructive border-destructive/20",
  no_show: "bg-destructive/10 text-destructive border-destructive/20",
};

export function StatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        STATUS_STYLES[status],
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function TypeBadge({
  type,
  className,
}: {
  type: ClientType;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        type === "mariee"
          ? "border-rose/30 bg-blush text-primary"
          : "border-champagne bg-champagne text-champagne-foreground",
        className,
      )}
    >
      {type === "mariee" ? "Mariée" : "Invitée"}
    </span>
  );
}
