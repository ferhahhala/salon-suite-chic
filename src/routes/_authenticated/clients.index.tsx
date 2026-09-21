import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, UserPlus } from "lucide-react";
import { AppShell } from "@/components/glam/AppShell";
import { ClientCard, EmptyState, LoadingBlock } from "@/components/glam/Cards";
import { ClientFormDialog } from "@/components/glam/ClientFormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppointments, useClients } from "@/lib/data";
import { todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ClientType } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/clients/")({
  head: () => ({
    meta: [
      { title: "Clients — Glam Room" },
      {
        name: "description",
        content: "Fiches clientes du salon : mariées et invitées, contacts et suivi.",
      },
      { property: "og:title", content: "Clients — Glam Room" },
      { property: "og:description", content: "Fiches clientes du salon Glam Room." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClientsPage,
});

function ClientsPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"tous" | ClientType>("tous");
  const [open, setOpen] = useState(false);

  const clients = useClients();
  const upcoming = useAppointments({ from: todayISO() });

  const list = (clients.data ?? []).filter((c) => {
    const matchQ =
      !q ||
      c.full_name.toLowerCase().includes(q.toLowerCase()) ||
      (c.phone ?? "").includes(q);
    return matchQ && (filter === "tous" || c.type === filter);
  });

  return (
    <AppShell
      title="Clients"
      subtitle={`${list.length} cliente${list.length > 1 ? "s" : ""}`}
      action={
        <Button size="sm" onClick={() => setOpen(true)}>
          <UserPlus className="mr-1.5 size-4" /> Ajouter
        </Button>
      }
    >
      <div className="relative mb-3">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher une cliente…"
          className="pl-9"
        />
      </div>

      <div className="mb-5 flex gap-2">
        {(
          [
            { v: "tous", l: "Toutes" },
            { v: "mariee", l: "Mariées" },
            { v: "invitee", l: "Invitées" },
          ] as const
        ).map(({ v, l }) => (
          <button
            key={v}
            type="button"
            onClick={() => setFilter(v)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs transition-colors",
              filter === v
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            {l}
          </button>
        ))}
      </div>

      {clients.isLoading ? (
        <LoadingBlock />
      ) : list.length === 0 ? (
        <EmptyState
          title="Aucune cliente"
          description="Ajoutez votre première cliente pour commencer."
        />
      ) : (
        <div className="space-y-2">
          {list.map((c) => (
            <ClientCard
              key={c.id}
              client={c}
              nextAppointment={(upcoming.data ?? []).find((a) => a.client_id === c.id)}
            />
          ))}
        </div>
      )}

      <ClientFormDialog
        open={open}
        onOpenChange={setOpen}
        onSaved={(id) => navigate({ to: "/clients/$id", params: { id } })}
      />
    </AppShell>
  );
}
