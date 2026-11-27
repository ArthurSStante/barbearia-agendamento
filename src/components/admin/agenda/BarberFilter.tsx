"use client";

import { useRouter } from "next/navigation";
import type { AdminBarber } from "@/lib/admin-data";
import type { AgendaView } from "@/lib/agenda-range";
import { inputClasses } from "../../ui/input";

type Props = {
  barbers: AdminBarber[];
  selectedId: string;
  view: AgendaView;
  date: string;
};

/** Lista de barbeiros: ao trocar, muda a URL (?barber=) e a agenda recarrega. */
export default function BarberFilter({ barbers, selectedId, view, date }: Props) {
  const router = useRouter();

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams({ tab: "agenda", view, date });
    if (event.target.value) params.set("barber", event.target.value);
    router.push(`/admin?${params}`);
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="barber-filter" className="shrink-0 text-sm text-muted">
        Barbeiro
      </label>
      <select id="barber-filter" value={selectedId} onChange={handleChange} className={`${inputClasses} lg:w-56`}>
        <option value="">Todos</option>
        {barbers.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
    </div>
  );
}
