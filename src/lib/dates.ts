/*
 * Funções de data que sempre usam o fuso de São Paulo, não importa onde o código
 * rode (o servidor da Vercel, por exemplo, roda em UTC).
 *
 * Neste arquivo "date" é sempre um texto "AAAA-MM-DD" (um dia do calendário de
 * São Paulo) e "Date" é um instante exato no tempo (objeto do JavaScript).
 */
import { BOOKING_WINDOW_DAYS, BUSINESS_HOURS, TIMEZONE } from "./business-hours";

// Formatador que "lê" um instante como data e hora de São Paulo.
const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function zonedParts(instant: Date) {
  const get = (type: string) =>
    Number(partsFormatter.formatToParts(instant).find((p) => p.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Diferença em minutos entre São Paulo e UTC naquele instante (ex.: -180). */
function offsetMinutes(instant: Date): number {
  const p = zonedParts(instant);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - instant.getTime()) / 60000);
}

function splitDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

/** Valida o formato "AAAA-MM-DD" e se a data existe (31/02 não passa). */
export function isValidDateString(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const { year, month, day } = splitDate(date);
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

/**
 * Converte "dia em São Paulo + minutos desde a meia-noite" no instante exato.
 * Ex.: ("2026-12-01", 540) -> 2026-12-01T12:00:00Z (09:00 em SP = 12:00 UTC).
 */
export function zonedTimeToUtc(date: string, minutesOfDay: number): Date {
  const { year, month, day } = splitDate(date);
  // Primeiro finge que o horário é UTC, depois corrige pelo fuso.
  const guess = Date.UTC(year, month - 1, day, 0, minutesOfDay);
  const first = guess - offsetMinutes(new Date(guess)) * 60000;
  // Segunda passada: se houvesse horário de verão, o fuso poderia mudar no meio.
  return new Date(guess - offsetMinutes(new Date(first)) * 60000);
}

/** Dia do calendário de São Paulo para um instante: "AAAA-MM-DD". */
export function toZonedDateString(instant: Date): string {
  const p = zonedParts(instant);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Hora de São Paulo para um instante: "09:15". */
export function toZonedTimeLabel(instant: Date): string {
  const p = zonedParts(instant);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

/** Dia da semana de uma data "AAAA-MM-DD" (0 = domingo). Não depende de fuso. */
export function weekdayOf(date: string): number {
  const { year, month, day } = splitDate(date);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Soma dias a uma data "AAAA-MM-DD". */
export function addDays(date: string, days: number): string {
  const { year, month, day } = splitDate(date);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/**
 * Dias em que a barbearia abre, de hoje até BOOKING_WINDOW_DAYS à frente.
 * Usado para montar a lista de dias no passo 3.
 */
export function getBookableDates(now: Date, windowDays = BOOKING_WINDOW_DAYS): string[] {
  const today = toZonedDateString(now);
  const dates: string[] = [];
  for (let i = 0; i < windowDays; i++) {
    const date = addDays(today, i);
    if (BUSINESS_HOURS[weekdayOf(date)]) dates.push(date);
  }
  return dates;
}
