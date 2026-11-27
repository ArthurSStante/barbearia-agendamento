/*
 * Qual período a agenda do painel mostra: um dia ou uma semana.
 * Lê os parâmetros da URL (?view=semana&date=2026-12-01) de forma segura:
 * qualquer valor estranho cai no padrão (hoje, visão do dia).
 */
import { addDays, isValidDateString, toZonedDateString, weekdayOf, zonedTimeToUtc } from "./dates";

export type AgendaView = "dia" | "semana";

export type AgendaRange = {
  view: AgendaView;
  /** Data de referência escolhida. */
  date: string;
  /** Dias mostrados, em ordem ("AAAA-MM-DD"). */
  days: string[];
  /** Instantes de início e fim (fim exclusivo) para a consulta no banco. */
  from: Date;
  to: Date;
  /** Datas para os botões "anterior" e "próximo". */
  prev: string;
  next: string;
};

export function resolveAgendaRange(viewParam: unknown, dateParam: unknown, now: Date): AgendaRange {
  const view: AgendaView = viewParam === "semana" ? "semana" : "dia";
  const date = typeof dateParam === "string" && isValidDateString(dateParam) ? dateParam : toZonedDateString(now);

  let first = date;
  let length = 1;
  if (view === "semana") {
    // Semana de segunda a domingo. weekdayOf: 0 = domingo, então domingo volta 6 dias.
    const weekday = weekdayOf(date);
    first = addDays(date, weekday === 0 ? -6 : 1 - weekday);
    length = 7;
  }

  const days = Array.from({ length }, (_, i) => addDays(first, i));
  return {
    view,
    date,
    days,
    from: zonedTimeToUtc(first, 0),
    to: zonedTimeToUtc(addDays(first, length), 0),
    prev: addDays(date, -length),
    next: addDays(date, length),
  };
}
