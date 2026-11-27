/*
 * Status de um agendamento e quais mudanças são permitidas.
 * pending (aguardando) -> confirmed (confirmado) -> done (concluído)
 * pending ou confirmed -> canceled (cancelado)
 * Concluído e cancelado são finais.
 */
export const STATUSES = ["pending", "confirmed", "done", "canceled"] as const;
export type AppointmentStatus = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pending: "Aguardando",
  confirmed: "Confirmado",
  done: "Concluído",
  canceled: "Cancelado",
};

/** Texto do botão que leva PARA cada status. */
export const ACTION_LABEL: Record<AppointmentStatus, string> = {
  pending: "Reabrir",
  confirmed: "Confirmar",
  done: "Concluir",
  canceled: "Cancelar",
};

const TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  pending: ["confirmed", "canceled"],
  confirmed: ["done", "canceled"],
  done: [],
  canceled: [],
};

export function nextStatuses(current: AppointmentStatus): AppointmentStatus[] {
  return TRANSITIONS[current];
}

export function canChangeStatus(from: AppointmentStatus, to: AppointmentStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function isStatus(value: unknown): value is AppointmentStatus {
  return typeof value === "string" && (STATUSES as readonly string[]).includes(value);
}
