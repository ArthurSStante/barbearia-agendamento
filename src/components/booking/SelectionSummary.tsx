import type { Barber, Service } from "@/lib/booking";
import { formatLongDate, formatPrice } from "@/lib/format";

type Props = {
  service: Service | null;
  /** undefined = ainda não escolheu; null = "qualquer um". */
  barber: Barber | null | undefined;
  date: string | null;
  time: string | null;
};

/** Resumo do que já foi escolhido, mostrado acima dos passos 2 a 4. */
export default function SelectionSummary({ service, barber, date, time }: Props) {
  const items: string[] = [];
  if (service) items.push(`${service.name} · ${formatPrice(service.price)}`);
  if (barber !== undefined) items.push(barber ? barber.name : "Qualquer barbeiro");
  if (date && time) items.push(`${formatLongDate(date)} às ${time}`);
  if (items.length === 0) return null;

  return (
    <ul className="mb-6 flex flex-wrap gap-2 text-xs" aria-label="Suas escolhas">
      {items.map((item) => (
        <li key={item} className="rounded-full border border-line bg-ink-soft px-3 py-1.5 text-muted first-letter:uppercase">
          {item}
        </li>
      ))}
    </ul>
  );
}
