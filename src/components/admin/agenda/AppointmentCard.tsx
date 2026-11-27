import type { AdminAppointment } from "@/lib/admin-data";
import { STATUS_LABEL, type AppointmentStatus } from "@/lib/appointment-status";
import { formatPhone } from "@/lib/customer";
import { toZonedTimeLabel } from "@/lib/dates";
import StatusActions from "./StatusActions";

const BADGE: Record<AppointmentStatus, string> = {
  pending: "border-gold/60 text-gold",
  confirmed: "border-emerald-400/60 text-emerald-300",
  done: "border-line text-muted",
  canceled: "border-danger/50 text-danger",
};

export default function AppointmentCard({ appointment: a }: { appointment: AdminAppointment }) {
  const canceled = a.status === "canceled";

  return (
    <article className={`rounded-xl border border-line bg-ink-card p-3 ${canceled ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <p className={`font-semibold ${canceled ? "line-through" : ""}`}>
          {toZonedTimeLabel(new Date(a.starts_at))}–{toZonedTimeLabel(new Date(a.ends_at))}
        </p>
        <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${BADGE[a.status]}`}>
          {STATUS_LABEL[a.status]}
        </span>
      </div>
      <p className="mt-1 text-sm">{a.customer_name}</p>
      <p className="text-sm text-muted">{a.service_name}</p>
      {/* Link do WhatsApp do cliente: 55 (Brasil) + DDD + número. */}
      <a
        href={`https://wa.me/55${a.customer_phone}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-block text-sm text-gold underline underline-offset-2 hover:text-gold-light"
      >
        {formatPhone(a.customer_phone)}
        <span className="sr-only"> (abre o WhatsApp do cliente)</span>
      </a>
      <StatusActions id={a.id} status={a.status} />
    </article>
  );
}
