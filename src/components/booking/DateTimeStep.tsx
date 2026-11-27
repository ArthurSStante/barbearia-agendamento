import type { PublicSlot } from "@/app/agendar/actions";
import { formatDateChip, formatLongDate } from "@/lib/format";

type Props = {
  dates: string[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  slots: PublicSlot[];
  loading: boolean;
  error: string | null;
  selectedStart: string | null;
  onSelectSlot: (slot: PublicSlot) => void;
};

// Separa os horários por período para a lista não ficar enorme.
const PERIODS = [
  { name: "Manhã", from: "00:00", to: "12:00" },
  { name: "Tarde", from: "12:00", to: "18:00" },
  { name: "Noite", from: "18:00", to: "24:00" },
];

export default function DateTimeStep(props: Props) {
  const { dates, selectedDate, onSelectDate, slots, loading, error, selectedStart, onSelectSlot } = props;

  return (
    <div>
      <h3 className="text-sm font-semibold text-muted">Escolha o dia</h3>
      {/* Lista rolável na horizontal no celular; quebra em linhas no computador. */}
      <ul className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0">
        {dates.map((date) => {
          const chip = formatDateChip(date);
          const selected = date === selectedDate;
          return (
            <li key={date} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelectDate(date)}
                aria-pressed={selected}
                aria-label={formatLongDate(date)}
                className={`flex w-16 flex-col items-center rounded-xl border py-2 transition-colors ${
                  // Hover neutro (borda clara): dourado fica só para o dia selecionado,
                  // senão o dia sob o cursor parece escolhido.
                  selected ? "border-gold bg-gold text-ink" : "border-line bg-ink-card hover:border-cream/40"
                }`}
              >
                <span className="text-xs uppercase">{chip.weekday}</span>
                <span className="font-display text-xl font-bold">{chip.day}</span>
                <span className="text-xs">{chip.month}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {selectedDate && (
        // aria-live: o leitor de tela anuncia quando os horários terminam de carregar.
        <div className="mt-6" aria-live="polite">
          <h3 className="text-sm font-semibold text-muted">
            Horários livres em <span className="text-cream">{formatLongDate(selectedDate)}</span>
          </h3>

          {loading ? (
            <p className="mt-4 text-sm text-muted">Carregando horários…</p>
          ) : error ? (
            <p className="mt-4 text-sm text-danger" role="alert">
              {error}
            </p>
          ) : slots.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-line bg-ink-card p-4 text-sm text-muted">
              Não há horários livres neste dia. Tente outro dia ou outro barbeiro.
            </p>
          ) : (
            PERIODS.map((period) => {
              const inPeriod = slots.filter((s) => s.label >= period.from && s.label < period.to);
              if (inPeriod.length === 0) return null;
              return (
                <div key={period.name} className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{period.name}</p>
                  <ul className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
                    {inPeriod.map((slot) => {
                      const selected = slot.start === selectedStart;
                      return (
                        <li key={slot.start}>
                          <button
                            type="button"
                            onClick={() => onSelectSlot(slot)}
                            aria-pressed={selected}
                            className={`min-h-11 w-full rounded-lg border text-sm font-semibold transition-colors ${
                              selected ? "border-gold bg-gold text-ink" : "border-line bg-ink-card hover:border-cream/40"
                            }`}
                          >
                            {slot.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
