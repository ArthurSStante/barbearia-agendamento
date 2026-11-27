/*
 * Cálculo dos horários livres. É uma função "pura": recebe tudo pronto
 * (duração, barbeiros, horários ocupados e o "agora") e só faz contas.
 * Por isso dá para testar sem banco de dados (veja slots.test.ts).
 */
import { BUSINESS_HOURS, SLOT_STEP_MIN } from "./business-hours";
import { toZonedDateString, weekdayOf, zonedTimeToUtc } from "./dates";

/** Um período em que o barbeiro NÃO está livre (agendamento ou bloqueio). */
export type BusyInterval = {
  barberId: string;
  start: Date;
  end: Date;
};

export type AvailableSlot = {
  /** Instante de início em ISO (UTC), ex.: "2026-12-01T12:00:00.000Z". */
  start: string;
  end: string;
  /** Hora em São Paulo, para mostrar na tela: "09:00". */
  label: string;
  /** Barbeiros livres nesse horário (usado na opção "qualquer um"). */
  barberIds: string[];
};

export type SlotQuery = {
  /** Dia em São Paulo, "AAAA-MM-DD". */
  date: string;
  /** Duração do serviço escolhido. */
  durationMin: number;
  /** Um barbeiro só, ou todos os ativos quando o cliente escolhe "qualquer um". */
  barberIds: string[];
  busy: BusyInterval[];
  /** Momento atual. Vem de fora para os testes poderem "congelar" o relógio. */
  now: Date;
};

/** Dois períodos se cruzam se um começa antes do outro terminar (e vice-versa). */
function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function getAvailableSlots({ date, durationMin, barberIds, busy, now }: SlotQuery): AvailableSlot[] {
  const hours = BUSINESS_HOURS[weekdayOf(date)];
  if (!hours) return []; // dia fechado
  if (date < toZonedDateString(now)) return []; // dia que já passou
  if (durationMin <= 0 || barberIds.length === 0) return [];

  const slots: AvailableSlot[] = [];

  // Anda de 15 em 15 min. A condição "+ durationMin <= close" garante que o
  // serviço inteiro termine até a hora de fechar (não só que comece antes).
  for (let minute = hours.open; minute + durationMin <= hours.close; minute += SLOT_STEP_MIN) {
    const start = zonedTimeToUtc(date, minute);
    const end = new Date(start.getTime() + durationMin * 60000);

    if (start.getTime() <= now.getTime()) continue; // hoje, mas já passou

    const free = barberIds.filter(
      (barberId) =>
        !busy.some(
          (b) =>
            b.barberId === barberId &&
            overlaps(start.getTime(), end.getTime(), b.start.getTime(), b.end.getTime()),
        ),
    );

    if (free.length > 0) {
      const hh = String(Math.floor(minute / 60)).padStart(2, "0");
      const mm = String(minute % 60).padStart(2, "0");
      slots.push({ start: start.toISOString(), end: end.toISOString(), label: `${hh}:${mm}`, barberIds: free });
    }
  }

  return slots;
}
