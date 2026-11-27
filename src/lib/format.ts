import { TIMEZONE } from "./business-hours";
import { zonedTimeToUtc } from "./dates";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 60 -> "R$ 60,00" */
export function formatPrice(value: number): string {
  return currency.format(value);
}

/** 40 -> "40 min", 70 -> "1h10", 120 -> "2h" */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

// Meio-dia é usado só para "apontar" para o dia certo, longe da meia-noite,
// assim a troca de fuso nunca empurra a data para o dia anterior.
function noonOf(date: string): Date {
  return zonedTimeToUtc(date, 12 * 60);
}

/** "2026-12-01" -> "terça-feira, 1 de dezembro" */
export function formatLongDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(noonOf(date));
}

/** "2026-12-01" -> { weekday: "ter", day: "01", month: "dez" } (botões de dia) */
export function formatDateChip(date: string) {
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-BR", { timeZone: TIMEZONE, ...options })
      .format(noonOf(date))
      .replace(".", "");
  return {
    weekday: fmt({ weekday: "short" }),
    day: fmt({ day: "2-digit" }),
    month: fmt({ month: "short" }),
  };
}
