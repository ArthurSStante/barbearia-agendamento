import { getAllBarbers } from "@/lib/admin-data";
import type { createSessionClient } from "@/lib/supabase/server";
import BarberForm from "./BarberForm";

type Props = { supabase: Awaited<ReturnType<typeof createSessionClient>> };

export default async function BarbersTab({ supabase }: Props) {
  const barbers = await getAllBarbers(supabase);

  return (
    <div className="space-y-8">
      <section aria-labelledby="barbers-title">
        <h2 id="barbers-title" className="font-display text-xl font-semibold">
          Barbeiros
        </h2>
        <p className="mt-1 text-sm text-muted">
          Barbeiro inativo some do site de agendamento, mas os horários já marcados continuam na agenda.
        </p>
        <ul className="mt-4 space-y-3">
          {barbers.map((barber) => (
            <li key={barber.id}>
              <BarberForm barber={barber} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="new-barber">
        <h2 id="new-barber" className="font-display text-xl font-semibold">
          Novo barbeiro
        </h2>
        <div className="mt-4">
          <BarberForm />
        </div>
      </section>
    </div>
  );
}
