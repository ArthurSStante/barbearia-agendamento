import Link from "next/link";
import type { AdminBarber } from "@/lib/admin-data";
import type { AgendaRange, AgendaView } from "@/lib/agenda-range";
import { formatDateChip, formatLongDate } from "@/lib/format";
import BarberFilter from "./BarberFilter";

type Props = {
  range: AgendaRange;
  barbers: AdminBarber[];
  selectedBarberId: string;
};

/** Monta o link da agenda mantendo o filtro de barbeiro. */
export function agendaHref(view: AgendaView, date?: string, barber?: string) {
  const params = new URLSearchParams({ tab: "agenda", view });
  if (date) params.set("date", date);
  if (barber) params.set("barber", barber);
  return `/admin?${params}`;
}

function rangeTitle(range: AgendaRange) {
  if (range.view === "dia") return formatLongDate(range.date);
  const first = formatDateChip(range.days[0]);
  const last = formatDateChip(range.days.at(-1)!);
  return `${first.day} ${first.month} – ${last.day} ${last.month}`;
}

const pill = "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-semibold transition-colors";

export default function AgendaToolbar({ range, barbers, selectedBarberId }: Props) {
  const barber = selectedBarberId || undefined;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {(["dia", "semana"] as const).map((view) => (
          <Link
            key={view}
            href={agendaHref(view, range.date, barber)}
            aria-current={range.view === view ? "true" : undefined}
            className={`${pill} ${range.view === view ? "border-gold bg-gold text-ink" : "border-line text-muted hover:border-gold hover:text-gold"}`}
          >
            {view === "dia" ? "Dia" : "Semana"}
          </Link>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden />
        <Link href={agendaHref(range.view, range.prev, barber)} className={`${pill} border-line hover:border-gold`} aria-label="Período anterior">
          ←
        </Link>
        <Link href={agendaHref(range.view, undefined, barber)} className={`${pill} border-line hover:border-gold`}>
          Hoje
        </Link>
        <Link href={agendaHref(range.view, range.next, barber)} className={`${pill} border-line hover:border-gold`} aria-label="Próximo período">
          →
        </Link>
        <h2 className="w-full font-display text-xl font-semibold first-letter:uppercase sm:ml-2 sm:w-auto">{rangeTitle(range)}</h2>
      </div>

      <BarberFilter barbers={barbers} selectedId={selectedBarberId} view={range.view} date={range.date} />
    </div>
  );
}
