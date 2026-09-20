import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatDate,
  formatDuration,
  formatMoney,
  formatTime,
} from "@/lib/format";
import { PAYMENT_TYPE_LABEL, type AppointmentFull, type Client, type PaymentFull, type Service } from "@/lib/types";
import { ClientAvatar } from "./ClientAvatar";
import { StatusBadge, TypeBadge } from "./StatusBadge";

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="section-label">{children}</h2>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  tone = "rose",
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  tone?: "rose" | "champagne" | "sage" | "muted";
}) {
  const tones = {
    rose: "bg-blush border-rose/20",
    champagne: "bg-champagne border-champagne",
    sage: "bg-sage/60 border-sage",
    muted: "bg-muted border-border",
  };
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-2xl border p-4 shadow-[var(--shadow-soft)]",
        tones[tone],
      )}
    >
      {icon ? <div className="mb-1 text-primary">{icon}</div> : null}
      <span className="font-display text-2xl leading-none font-semibold text-foreground">
        {value}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export function AppointmentCard({ appointment }: { appointment: AppointmentFull }) {
  const client = appointment.client;
  return (
    <Link
      to="/appointments/$id"
      params={{ id: appointment.id }}
      className="surface-card flex items-center gap-3 p-3 transition-shadow hover:shadow-[var(--shadow-lift)]"
    >
      <div className="w-14 shrink-0 text-center">
        <div className="font-display text-lg font-semibold">
          {formatTime(appointment.start_time)}
        </div>
        <div className="text-[10px] text-muted-foreground">
          {formatTime(appointment.end_time)}
        </div>
      </div>
      <ClientAvatar name={client?.full_name ?? "?"} path={client?.photo_url} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{client?.full_name ?? "Cliente"}</div>
        <div className="truncate text-xs text-muted-foreground">
          {appointment.service?.name ?? "Service"}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {client ? <TypeBadge type={client.type} /> : null}
          <StatusBadge status={appointment.status} />
        </div>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

export function ClientCard({
  client,
  nextAppointment,
}: {
  client: Client;
  nextAppointment?: AppointmentFull | undefined;
}) {
  return (
    <Link
      to="/clients/$id"
      params={{ id: client.id }}
      className="surface-card flex items-center gap-3 p-3 transition-shadow hover:shadow-[var(--shadow-lift)]"
    >
      <ClientAvatar name={client.full_name} path={client.photo_url} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{client.full_name}</span>
          <TypeBadge type={client.type} />
        </div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground">
          {nextAppointment
            ? `${formatDate(nextAppointment.appointment_date)} — ${formatTime(nextAppointment.start_time)} · ${nextAppointment.service?.name ?? ""}`
            : "Aucun rendez-vous à venir"}
        </div>
        {client.phone ? (
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Phone className="size-3" /> {client.phone}
          </div>
        ) : null}
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

export function ServiceCard({
  service,
  onClick,
  selected,
  actions,
}: {
  service: Service;
  onClick?: () => void;
  selected?: boolean;
  actions?: ReactNode;
}) {
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "surface-card flex w-full items-center justify-between gap-3 p-4 text-left",
        onClick && "transition-shadow hover:shadow-[var(--shadow-lift)]",
        selected && "border-primary ring-2 ring-primary/30",
        !service.active && "opacity-60",
      )}
    >
      <div className="min-w-0">
        <div className="truncate font-medium">{service.name}</div>
        <div className="text-xs text-muted-foreground">
          {formatDuration(service.duration_minutes)}
          {service.active ? "" : " · inactif"}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-display text-lg font-semibold whitespace-nowrap">
          {formatMoney(service.price)}
        </span>
        {actions}
      </div>
    </Wrapper>
  );
}

export function PaymentCard({ payment }: { payment: PaymentFull }) {
  return (
    <div className="surface-card flex items-center gap-3 p-3">
      <ClientAvatar
        name={payment.client?.full_name ?? "?"}
        path={payment.client?.photo_url}
        size="sm"
      />
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">
          {payment.client?.full_name ?? "Cliente"}
        </div>
        <div className="text-xs text-muted-foreground">
          {PAYMENT_TYPE_LABEL[payment.payment_type]} · {formatDate(payment.payment_date)}
        </div>
      </div>
      <span className="font-display text-lg font-semibold whitespace-nowrap text-primary">
        {formatMoney(payment.amount)}
      </span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="surface-card flex flex-col items-center gap-2 px-6 py-10 text-center">
      <p className="font-display text-lg">{title}</p>
      {description ? (
        <p className="text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action}
    </div>
  );
}

export function LoadingBlock({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}
