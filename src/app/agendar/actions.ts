"use server";
/*
 * Server Actions: funções que o navegador chama, mas que rodam no servidor.
 * Tudo que chega aqui pode ter sido alterado por alguém mal-intencionado,
 * então revalidamos TUDO (ids, data, horário, nome e telefone).
 */
import type { BookingConfirmation } from "@/lib/booking";
import { getActiveBarbers, getActiveServices, getBusyIntervals } from "@/lib/catalog";
import { validateCustomer, type CustomerErrors } from "@/lib/customer";
import { addDays, isValidDateString, toZonedDateString, zonedTimeToUtc } from "@/lib/dates";
import { getAvailableSlots, type AvailableSlot } from "@/lib/slots";
import { createPublicClient } from "@/lib/supabase/public";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Horário livre como o navegador recebe (sem a lista de barbeiros). */
export type PublicSlot = Pick<AvailableSlot, "start" | "label">;

/**
 * Calcula os horários livres de um dia. Usado tanto para mostrar os horários
 * (passo 3) quanto para conferir de novo na hora de salvar.
 */
async function computeSlots(serviceId: string, barberId: string | null, date: string) {
  if (!UUID.test(serviceId) || (barberId !== null && !UUID.test(barberId)) || !isValidDateString(date)) {
    return null;
  }
  const [services, barbers] = await Promise.all([getActiveServices(), getActiveBarbers()]);
  const service = services.find((s) => s.id === serviceId);
  if (!service) return null;

  // "Qualquer um" (null) = considera todos os barbeiros ativos.
  const barberIds = barberId ? barbers.filter((b) => b.id === barberId).map((b) => b.id) : barbers.map((b) => b.id);
  if (barberIds.length === 0) return null;

  // Busca o que está ocupado do começo deste dia ao começo do dia seguinte (em SP).
  const busy = await getBusyIntervals(zonedTimeToUtc(date, 0), zonedTimeToUtc(addDays(date, 1), 0));
  const slots = getAvailableSlots({ date, durationMin: service.duration_min, barberIds, busy, now: new Date() });
  return { service, barbers, slots };
}

export async function fetchAvailableSlots(
  serviceId: string,
  barberId: string | null,
  date: string,
): Promise<{ slots: PublicSlot[] } | { error: string }> {
  try {
    const result = await computeSlots(serviceId, barberId, date);
    if (!result) return { error: "Escolha inválida. Volte e selecione o serviço novamente." };
    return { slots: result.slots.map(({ start, label }) => ({ start, label })) };
  } catch (e) {
    console.error(e);
    return { error: "Não foi possível carregar os horários. Tente de novo em instantes." };
  }
}

export type CreateBookingInput = {
  serviceId: string;
  barberId: string | null;
  start: string;
  name: string;
  phone: string;
};

export type CreateBookingResult =
  | { ok: true; booking: BookingConfirmation }
  | { ok: false; error: string; fieldErrors?: CustomerErrors; slotTaken?: boolean };

const SLOT_TAKEN = "Esse horário acabou de ser reservado por outra pessoa. Escolha outro, por favor.";

export async function createBooking(input: CreateBookingInput): Promise<CreateBookingResult> {
  const { data: customer, errors } = validateCustomer({ name: input.name, phone: input.phone });
  if (!customer) return { ok: false, error: "Confira os dados destacados.", fieldErrors: errors };

  const startDate = new Date(input.start);
  if (Number.isNaN(startDate.getTime())) return { ok: false, error: "Horário inválido." };
  const date = toZonedDateString(startDate);

  try {
    const result = await computeSlots(input.serviceId, input.barberId, date);
    if (!result) return { ok: false, error: "Escolha inválida. Recomece o agendamento." };

    // Confere de novo: o horário ainda está livre AGORA?
    const slot = result.slots.find((s) => s.start === startDate.toISOString());
    if (!slot) return { ok: false, error: SLOT_TAKEN, slotTaken: true };

    // "Qualquer um": sorteia entre os barbeiros livres para dividir o trabalho.
    const barberId = input.barberId ?? slot.barberIds[Math.floor(Math.random() * slot.barberIds.length)];
    const barber = result.barbers.find((b) => b.id === barberId)!;

    const { error } = await createPublicClient().from("appointments").insert({
      service_id: result.service.id,
      barber_id: barberId,
      customer_name: customer.name,
      customer_phone: customer.phone,
      starts_at: slot.start,
      ends_at: slot.end,
      status: "pending",
    });

    if (error) {
      // 23P01 = a exclusion constraint do banco barrou: alguém pegou o horário
      // entre a nossa conferência e o insert.
      if (error.code === "23P01") return { ok: false, error: SLOT_TAKEN, slotTaken: true };
      console.error("Erro ao salvar agendamento:", error);
      return { ok: false, error: "Não foi possível concluir o agendamento. Tente de novo." };
    }

    return {
      ok: true,
      booking: {
        serviceName: result.service.name,
        price: result.service.price,
        barberName: barber.name,
        date,
        time: slot.label,
        customerName: customer.name,
      },
    };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Não foi possível concluir o agendamento. Tente de novo." };
  }
}
