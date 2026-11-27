import type { AdminAppointment, AdminBarber, AdminBlock } from "@/lib/admin-data";
import { BUSINESS_HOURS } from "@/lib/business-hours";
import { toZonedDateString, toZonedTimeLabel, weekdayOf } from "@/lib/dates";
import { formatLongDate, formatPrice } from "@/lib/format";
import AppointmentCard from "./AppointmentCard";

type Props = {
  date: string;
  /** Visão da semana: cabeçalho menor e colunas mais compactas. */
  compact: boolean;
  barbers: AdminBarber[];
  appointments: AdminAppointment[];
  blocks: AdminBlock[];
};

/** Um dia da agenda, com uma coluna por barbeiro. */
export default function AgendaDay({ date, compact, barbers, appointments, blocks }: Props) {
  // Pega só o que começa neste dia (no fuso de São Paulo).
  const sameDay = (iso: string) => toZonedDateString(new Date(iso)) === date;
  const dayAppointments = appointments.filter((a) => sameDay(a.starts_at));
  const dayBlocks = blocks.filter((b) => sameDay(b.starts_at));

  const active = dayAppointments.filter((a) => a.status !== "canceled");
  const expected = active.reduce((sum, a) => sum + a.price, 0);
  const closed = !BUSINESS_HOURS[weekdayOf(date)];

  // Na semana, dia fechado e sem nada marcado vira só uma linha.
  if (compact && closed && dayAppointments.length === 0 && dayBlocks.length === 0) {
    return (
      <p className="border-t border-line pt-4 text-sm text-muted first-letter:uppercase">
        {formatLongDate(date)} · fechado
      </p>
    );
  }

  return (
    <section aria-label={formatLongDate(date)} className={compact ? "border-t border-line pt-4" : undefined}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className={`font-display font-semibold first-letter:uppercase ${compact ? "text-lg" : "sr-only"}`}>
          {formatLongDate(date)}
        </h3>
        <p className="text-sm text-muted">
          {closed ? "Barbearia fechada · " : ""}
          {active.length} agendamento{active.length === 1 ? "" : "s"} · {formatPrice(expected)} previstos
        </p>
      </div>

      <div className={`mt-3 grid gap-4 ${barbers.length > 1 ? "md:grid-cols-2 lg:grid-cols-3" : ""}`}>
        {barbers.map((barber) => {
          const items = dayAppointments.filter((a) => a.barber_id === barber.id);
          const barberBlocks = dayBlocks.filter((b) => b.barber_id === barber.id);
          return (
            <div key={barber.id} className="rounded-2xl border border-line bg-ink-soft p-3 md:p-4">
              <h4 className="text-sm font-semibold">
                {barber.name}
                {!barber.active && <span className="ml-2 text-xs font-normal text-muted">(inativo)</span>}
              </h4>
              {items.length === 0 && barberBlocks.length === 0 ? (
                <p className="mt-3 text-sm text-muted">Nenhum horário marcado.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {barberBlocks.map((block) => (
                    <li key={block.id} className="rounded-xl border border-dashed border-line px-3 py-2 text-sm text-muted">
                      <span className="font-semibold text-cream">
                        {toZonedTimeLabel(new Date(block.starts_at))}–{toZonedTimeLabel(new Date(block.ends_at))}
                      </span>{" "}
                      · Bloqueado{block.reason ? `: ${block.reason}` : ""}
                    </li>
                  ))}
                  {items.map((appointment) => (
                    <li key={appointment.id}>
                      <AppointmentCard appointment={appointment} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
