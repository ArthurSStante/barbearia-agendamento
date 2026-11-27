/*
 * Leitura de serviços, barbeiros e horários ocupados no banco (só no servidor).
 */
import "server-only";
import type { Barber, Service } from "./booking";
import type { BusyInterval } from "./slots";
import { createPublicClient } from "./supabase/public";

export async function getActiveServices(): Promise<Service[]> {
  const { data, error } = await createPublicClient()
    .from("services")
    .select("id, name, price, duration_min")
    .eq("active", true)
    .order("price");
  if (error) throw new Error(`Erro ao carregar serviços: ${error.message}`);
  // O Postgres devolve "numeric" como texto; Number() converte "60.00" em 60.
  return data.map((s) => ({ ...s, price: Number(s.price) }));
}

export async function getActiveBarbers(): Promise<Barber[]> {
  const { data, error } = await createPublicClient()
    .from("barbers")
    .select("id, name, specialty")
    .eq("active", true)
    .order("name");
  if (error) throw new Error(`Erro ao carregar barbeiros: ${error.message}`);
  return data;
}

/** Agendamentos ativos + bloqueios entre "from" e "to". Só horários, sem dados de clientes. */
export async function getBusyIntervals(from: Date, to: Date): Promise<BusyInterval[]> {
  const { data, error } = await createPublicClient().rpc("get_busy_slots", {
    p_from: from.toISOString(),
    p_to: to.toISOString(),
  });
  if (error) throw new Error(`Erro ao consultar horários: ${error.message}`);
  return (data as { barber_id: string; starts_at: string; ends_at: string }[]).map((row) => ({
    barberId: row.barber_id,
    start: new Date(row.starts_at),
    end: new Date(row.ends_at),
  }));
}
