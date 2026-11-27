import { getAllBarbers, getAppointments, getBlocks } from "@/lib/admin-data";
import { resolveAgendaRange } from "@/lib/agenda-range";
import type { createSessionClient } from "@/lib/supabase/server";
import AgendaDay from "./AgendaDay";
import AgendaToolbar from "./AgendaToolbar";

type Props = {
  supabase: Awaited<ReturnType<typeof createSessionClient>>;
  params: Record<string, string | string[] | undefined>;
};

export default async function AgendaTab({ supabase, params }: Props) {
  const range = resolveAgendaRange(params.view, params.date, new Date());
  const [appointments, blocks, allBarbers] = await Promise.all([
    getAppointments(supabase, range.from, range.to),
    getBlocks(supabase, range.from, range.to),
    getAllBarbers(supabase),
  ]);

  // Mostra barbeiros ativos e também inativos que ainda têm algo no período.
  const busyIds = new Set([...appointments, ...blocks].map((item) => item.barber_id));
  const barbers = allBarbers.filter((b) => b.active || busyIds.has(b.id));

  // Filtro "?barber=": se o id não existir, ignora e mostra todos.
  const barberParam = typeof params.barber === "string" ? params.barber : "";
  const selected = barbers.find((b) => b.id === barberParam);
  const shownBarbers = selected ? [selected] : barbers;

  return (
    <div>
      <AgendaToolbar range={range} barbers={barbers} selectedBarberId={selected?.id ?? ""} />
      <div className="mt-6 space-y-8">
        {range.days.map((day) => (
          <AgendaDay
            key={day}
            date={day}
            compact={range.view === "semana"}
            barbers={shownBarbers}
            appointments={appointments.filter((a) => shownBarbers.some((b) => b.id === a.barber_id))}
            blocks={blocks.filter((b) => shownBarbers.some((barber) => barber.id === b.barber_id))}
          />
        ))}
      </div>
    </div>
  );
}
