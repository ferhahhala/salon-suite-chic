import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  Home,
  LayoutGrid,
  Plus,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Accueil", icon: Home, exact: true },
  { to: "/agenda", label: "Agenda", icon: CalendarDays, exact: false },
  { to: "/clients", label: "Clients", icon: Users, exact: false },
  { to: "/plus", label: "Plus", icon: LayoutGrid, exact: false },
] as const;

function NavItems({ vertical }: { vertical?: boolean }) {
  return (
    <>
      {NAV.map(({ to, label, icon: Icon, exact }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact }}
          className={cn(
            "flex items-center gap-3 rounded-2xl text-muted-foreground transition-colors",
            vertical
              ? "px-4 py-2.5 hover:bg-secondary"
              : "flex-1 flex-col justify-center gap-1 py-2 text-[11px]",
          )}
          activeProps={{
            className: vertical
              ? "bg-secondary text-primary font-medium"
              : "text-primary font-medium",
          }}
        >
          <Icon className={vertical ? "size-4" : "size-5"} />
          <span>{label}</span>
        </Link>
      ))}
    </>
  );
}

export function AppShell({
  title,
  subtitle,
  action,
  children,
  hideNewButton,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  hideNewButton?: boolean;
}) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-border bg-sidebar p-5 md:flex">
        <Link to="/" className="brand-title mb-8 block text-sm text-primary">
          Glam Room
        </Link>
        <nav className="flex flex-col gap-1">
          <NavItems vertical />
        </nav>
        {!hideNewButton ? (
          <button
            type="button"
            onClick={() => navigate({ to: "/appointments/new" })}
            className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-[var(--shadow-soft)] transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" /> Nouveau RDV
          </button>
        ) : null}
        <p className="mt-auto text-[11px] text-muted-foreground">
          Beauty &amp; Hair — Alger
        </p>
      </aside>

      <div className="md:pl-60">
        <header className="glam-gradient sticky top-0 z-20 border-b border-border px-4 py-4 md:px-8">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-display text-2xl leading-tight font-semibold">
                {title}
              </h1>
              {subtitle ? (
                <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
            {action}
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-4 pt-4 pb-28 md:px-8 md:pb-10">
          {children}
        </main>
      </div>

      {!hideNewButton ? (
        <button
          type="button"
          onClick={() => navigate({ to: "/appointments/new" })}
          aria-label="Nouveau rendez-vous"
          className="fixed right-4 bottom-20 z-30 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-lift)] md:hidden"
        >
          <Plus className="size-6" />
        </button>
      ) : null}

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-card px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden">
        <NavItems />
      </nav>
    </div>
  );
}
