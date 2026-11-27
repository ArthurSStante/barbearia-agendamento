/*
 * Regras fixas da agenda: fuso, horário de funcionamento e intervalo entre horários.
 * ATENÇÃO: o mesmo horário de funcionamento está repetido no trigger do banco
 * (supabase/schema.sql, função validate_appointment). Se mudar aqui, mude lá.
 */

export const TIMEZONE = "America/Sao_Paulo";

/** Os horários oferecidos começam de 15 em 15 minutos (09:00, 09:15, 09:30...). */
export const SLOT_STEP_MIN = 15;

/** Quantos dias à frente o cliente pode agendar. */
export const BOOKING_WINDOW_DAYS = 14;

export type OpeningHours = {
  /** Minutos desde a meia-noite. 9 * 60 = 09:00. */
  open: number;
  close: number;
};

/**
 * Índice = dia da semana (0 = domingo, 1 = segunda ... 6 = sábado).
 * null = fechado.
 */
export const BUSINESS_HOURS: (OpeningHours | null)[] = [
  null, // domingo
  null, // segunda
  { open: 9 * 60, close: 20 * 60 }, // terça
  { open: 9 * 60, close: 20 * 60 }, // quarta
  { open: 9 * 60, close: 20 * 60 }, // quinta
  { open: 9 * 60, close: 20 * 60 }, // sexta
  { open: 8 * 60, close: 18 * 60 }, // sábado
];
