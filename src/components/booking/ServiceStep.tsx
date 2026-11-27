import type { Service } from "@/lib/booking";
import { formatDuration, formatPrice } from "@/lib/format";
import OptionCard from "./OptionCard";

type Props = {
  services: Service[];
  selectedId: string | null;
  onSelect: (service: Service) => void;
};

export default function ServiceStep({ services, selectedId, onSelect }: Props) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {services.map((service) => (
        <li key={service.id}>
          <OptionCard selected={service.id === selectedId} onSelect={() => onSelect(service)}>
            <span className="flex items-start justify-between gap-4">
              <span>
                <span className="block font-display text-lg font-semibold">{service.name}</span>
                <span className="mt-1 block text-sm text-muted">{formatDuration(service.duration_min)}</span>
              </span>
              <span className="shrink-0 font-semibold text-gold">{formatPrice(service.price)}</span>
            </span>
          </OptionCard>
        </li>
      ))}
    </ul>
  );
}
