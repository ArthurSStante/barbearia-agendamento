/*
 * Validação dos formulários do painel (serviço, barbeiro e bloqueio).
 * Recebe o FormData cru e devolve os dados limpos ou uma mensagem de erro.
 */
import { isValidDateString, zonedTimeToUtc } from "./dates";

type Result<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export type ServiceInput = { name: string; price: number; duration_min: number; active: boolean };

export function parseServiceForm(form: FormData): Result<ServiceInput> {
  const name = text(form, "name").replace(/\s+/g, " ");
  // Aceita "60,50" (vírgula brasileira) além de "60.50".
  const price = Number(text(form, "price").replace(",", "."));
  const duration = Number(text(form, "duration_min"));

  if (name.length < 2 || name.length > 60) return { error: "O nome do serviço precisa ter de 2 a 60 caracteres." };
  if (!Number.isFinite(price) || price < 0 || price > 10000) return { error: "Preço inválido." };
  if (!Number.isInteger(duration) || duration < 5 || duration > 480) {
    return { error: "A duração deve ser um número inteiro entre 5 e 480 minutos." };
  }
  return {
    data: { name, price: Math.round(price * 100) / 100, duration_min: duration, active: form.get("active") === "on" },
  };
}

export type BarberInput = { name: string; specialty: string | null; active: boolean };

export function parseBarberForm(form: FormData): Result<BarberInput> {
  const name = text(form, "name").replace(/\s+/g, " ");
  const specialty = text(form, "specialty");
  if (name.length < 2 || name.length > 60) return { error: "O nome precisa ter de 2 a 60 caracteres." };
  if (specialty.length > 80) return { error: "A especialidade pode ter no máximo 80 caracteres." };
  return { data: { name, specialty: specialty || null, active: form.get("active") === "on" } };
}

export type BlockInput = { barberIds: string[]; starts_at: string; ends_at: string; reason: string | null };

/** "09:30" -> 570 (minutos desde a meia-noite) ou null se inválido. */
function parseTime(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [h, m] = [Number(match[1]), Number(match[2])];
  if (h > 24 || m > 59 || (h === 24 && m > 0)) return null;
  return h * 60 + m;
}

/**
 * @param activeBarberIds barbeiros que existem; "todos" vira essa lista inteira.
 * @param now usado para recusar bloqueio que já terminou.
 */
export function parseBlockForm(form: FormData, activeBarberIds: string[], now: Date): Result<BlockInput> {
  const barber = text(form, "barber_id");
  const date = text(form, "date");
  const start = parseTime(text(form, "start"));
  const end = parseTime(text(form, "end"));
  const reason = text(form, "reason").slice(0, 120);

  const barberIds = barber === "todos" ? activeBarberIds : activeBarberIds.filter((id) => id === barber);
  if (barberIds.length === 0) return { error: "Escolha um barbeiro." };
  if (!isValidDateString(date)) return { error: "Escolha uma data válida." };
  if (start === null || end === null) return { error: "Preencha início e fim no formato HH:MM." };
  if (end <= start) return { error: "O fim precisa ser depois do início." };

  const startsAt = zonedTimeToUtc(date, start);
  const endsAt = zonedTimeToUtc(date, end);
  if (endsAt <= now) return { error: "Esse horário já passou." };

  return {
    data: { barberIds, starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), reason: reason || null },
  };
}
