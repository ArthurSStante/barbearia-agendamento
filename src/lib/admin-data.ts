/*
 * Leituras do painel. Todas recebem o cliente com a sessão do admin
 * (vindo de requireAdmin), então o RLS do banco confere a permissão de novo.
 */
import "server-only";
import type { AppointmentStatus } from "./appointment-status";
import type { createSessionClient } from "./supabase/server";

type Client = Awaited<ReturnType<typeof createSessionClient>>;

export type AdminAppointment = {
  id: string;
  customer_name: string;
  customer_phone: string;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  barber_id: string;
  service_name: string;
  price: number;
};

export type AdminBlock = {
  id: string;
  barber_id: string;
  starts_at: string;
  ends_at: string;
  reason: string | null;
};

export type AdminService = { id: string; name: string; price: number; duration_min: number; active: boolean };
export type AdminBarber = { id: string; name: string; specialty: string | null; active: boolean };

function fail(what: string, message: string): never {
  throw new Error(`Erro ao carregar ${what}: ${message}`);
}

export async function getAppointments(supabase: Client, from: Date, to: Date): Promise<AdminAppointment[]> {
  const { data, error } = await supabase
    .from("appointments")
    // services(name, price): o Supabase busca junto o serviço ligado pelo service_id.
    .select("id, customer_name, customer_phone, starts_at, ends_at, status, barber_id, services(name, price)")
    .gte("starts_at", from.toISOString())
    .lt("starts_at", to.toISOString())
    .order("starts_at");
  if (error) fail("agendamentos", error.message);

  return data.map(({ services, ...a }) => {
    // O tipo gerado pode vir como objeto ou lista; normalizamos para um objeto.
    const service = Array.isArray(services) ? services[0] : services;
    return { ...a, status: a.status as AppointmentStatus, service_name: service?.name ?? "—", price: Number(service?.price ?? 0) };
  });
}

/** Bloqueios que cruzam o período [from, to). */
export async function getBlocks(supabase: Client, from: Date, to?: Date): Promise<AdminBlock[]> {
  let query = supabase.from("blocked_slots").select("id, barber_id, starts_at, ends_at, reason").gt("ends_at", from.toISOString());
  if (to) query = query.lt("starts_at", to.toISOString());
  const { data, error } = await query.order("starts_at");
  if (error) fail("bloqueios", error.message);
  return data;
}

export async function getAllServices(supabase: Client): Promise<AdminService[]> {
  const { data, error } = await supabase.from("services").select("id, name, price, duration_min, active").order("name");
  if (error) fail("serviços", error.message);
  return data.map((s) => ({ ...s, price: Number(s.price) }));
}

export async function getAllBarbers(supabase: Client): Promise<AdminBarber[]> {
  const { data, error } = await supabase.from("barbers").select("id, name, specialty, active").order("name");
  if (error) fail("barbeiros", error.message);
  return data;
}
