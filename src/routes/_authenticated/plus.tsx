import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, ChevronRight, Images, Settings, Wallet } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";

export const Route = createFileRoute("/_authenticated/plus")({
  head: () => ({ meta: [{ title: "Plus — Glam Room" }] }),
  component: PlusPage,
});

const ITEMS = [
  { to: "/payments", label: "Paiements", desc: "Acomptes et encaissements", Icon: Wallet },
  { to: "/inspiration", label: "Galerie d'inspiration", desc: "Chignons, voiles, accessoires", Icon: Images },
  { to: "/reminders", label: "Rappels", desc: "Rappels WhatsApp à envoyer", Icon: Bell },
  { to: "/settings", label: "Paramètres", desc: "Salon, services, horaires", Icon: Settings },
] as const;

function PlusPage() {
  return (
    <AppShell title="Plus">
      <div className="space-y-2">
        {ITEMS.map(({ to, label, desc, Icon }) => (
          <Link key={to} to={to} className="surface-card flex items-center gap-4 p-4 hover:shadow-[var(--shadow-lift)]">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-blush text-primary"><Icon className="size-5" /></div>
            <div className="flex-1"><div className="font-medium">{label}</div><div className="text-xs text-muted-foreground">{desc}</div></div>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
