"use server";
/*
 * Ações do painel. Cada uma começa com requireAdmin(): Server Actions podem
 * ser chamadas direto pela internet, então não dá para confiar só no proxy.
 * refresh() pede ao Next para redesenhar a página com os dados novos.
 */
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { parseBarberForm, parseBlockForm, parseServiceForm } from "@/lib/admin-forms";
import { canChangeStatus, isStatus, STATUS_LABEL } from "@/lib/appointment-status";
import { requireAdmin } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";

export type ActionResult = { ok: boolean; message: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const GENERIC_ERROR = "Não foi possível salvar. Tente de novo.";

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateAppointmentStatus(id: string, status: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(id) || !isStatus(status)) return { ok: false, message: "Pedido inválido." };

  const { data: current, error: readError } = await supabase.from("appointments").select("status").eq("id", id).single();
  if (readError || !current) return { ok: false, message: "Agendamento não encontrado." };
  if (!isStatus(current.status) || !canChangeStatus(current.status, status)) {
    return { ok: false, message: `Não dá para mudar de "${STATUS_LABEL[current.status as keyof typeof STATUS_LABEL] ?? current.status}" para "${STATUS_LABEL[status]}".` };
  }

  // .eq("status", current.status): só muda se ninguém mudou antes (ex.: duas abas abertas).
  const { error } = await supabase.from("appointments").update({ status }).eq("id", id).eq("status", current.status);
  if (error) {
    console.error(error);
    return { ok: false, message: GENERIC_ERROR };
  }
  refresh();
  return { ok: true, message: `Agendamento marcado como ${STATUS_LABEL[status].toLowerCase()}.` };
}

export async function createBlock(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { data: barbers, error: barbersError } = await supabase.from("barbers").select("id").eq("active", true);
  if (barbersError) return { ok: false, message: GENERIC_ERROR };

  const parsed = parseBlockForm(form, barbers.map((b) => b.id), new Date());
  if (!parsed.data) return { ok: false, message: parsed.error };

  const { barberIds, ...block } = parsed.data;
  const { error } = await supabase.from("blocked_slots").insert(barberIds.map((barber_id) => ({ barber_id, ...block })));
  if (error) {
    console.error(error);
    return { ok: false, message: GENERIC_ERROR };
  }

  // O bloqueio não cancela agendamentos que já existiam no horário: avisamos.
  const { count } = await supabase
    .from("appointments")
    .select("id", { count: "exact", head: true })
    .in("barber_id", barberIds)
    .in("status", ["pending", "confirmed"])
    .lt("starts_at", block.ends_at)
    .gt("ends_at", block.starts_at);

  refresh();
  return {
    ok: true,
    message: count
      ? `Horário bloqueado. Atenção: já existem ${count} agendamento(s) nesse período; cancele na agenda se precisar.`
      : "Horário bloqueado.",
  };
}

export async function deleteBlock(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(id)) return { ok: false, message: "Pedido inválido." };
  const { error } = await supabase.from("blocked_slots").delete().eq("id", id);
  if (error) return { ok: false, message: GENERIC_ERROR };
  refresh();
  return { ok: true, message: "Bloqueio removido." };
}

/** Cria (sem id) ou edita (com id) um serviço. */
export async function saveService(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseServiceForm(form);
  if (!parsed.data) return { ok: false, message: parsed.error };

  const id = String(form.get("id") ?? "");
  const { error } = id
    ? UUID.test(id)
      ? await supabase.from("services").update(parsed.data).eq("id", id)
      : { error: { code: "invalid", message: "id inválido" } }
    : await supabase.from("services").insert(parsed.data);

  if (error) {
    // 23505 = valor repetido numa coluna "unique" (o nome).
    if (error.code === "23505") return { ok: false, message: "Já existe um serviço com esse nome." };
    console.error(error);
    return { ok: false, message: GENERIC_ERROR };
  }
  refresh();
  return { ok: true, message: id ? "Serviço atualizado." : "Serviço criado." };
}

/** Cria (sem id) ou edita (com id) um barbeiro. */
export async function saveBarber(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = parseBarberForm(form);
  if (!parsed.data) return { ok: false, message: parsed.error };

  const id = String(form.get("id") ?? "");
  const { error } = id
    ? UUID.test(id)
      ? await supabase.from("barbers").update(parsed.data).eq("id", id)
      : { error: { code: "invalid", message: "id inválido" } }
    : await supabase.from("barbers").insert(parsed.data);

  if (error) {
    if (error.code === "23505") return { ok: false, message: "Já existe um barbeiro com esse nome." };
    console.error(error);
    return { ok: false, message: GENERIC_ERROR };
  }
  refresh();
  return { ok: true, message: id ? "Barbeiro atualizado." : "Barbeiro cadastrado." };
}
