import type { Barber } from "@/lib/booking";
import OptionCard from "./OptionCard";

type Props = {
  barbers: Barber[];
  /** undefined = nada escolhido ainda; null = "qualquer um". */
  selectedId: string | null | undefined;
  onSelect: (barber: Barber | null) => void;
};

/** Iniciais para o "avatar": "Rafael Moreira" -> "RM". */
function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export default function BarberStep({ barbers, selectedId, onSelect }: Props) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      <li>
        <OptionCard selected={selectedId === null} onSelect={() => onSelect(null)}>
          <span className="flex items-center gap-4">
            <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full border border-gold text-lg text-gold">
              ★
            </span>
            <span>
              <span className="block font-display text-lg font-semibold">Qualquer um</span>
              <span className="block text-sm text-muted">Mostra mais horários livres</span>
            </span>
          </span>
        </OptionCard>
      </li>
      {barbers.map((barber) => (
        <li key={barber.id}>
          <OptionCard selected={selectedId === barber.id} onSelect={() => onSelect(barber)}>
            <span className="flex items-center gap-4">
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-gold font-semibold text-ink">
                {initials(barber.name)}
              </span>
              <span>
                <span className="block font-display text-lg font-semibold">{barber.name}</span>
                {barber.specialty && <span className="block text-sm text-muted">{barber.specialty}</span>}
              </span>
            </span>
          </OptionCard>
        </li>
      ))}
    </ul>
  );
}
