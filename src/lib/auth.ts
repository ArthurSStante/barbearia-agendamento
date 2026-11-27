/*
 * Confere no servidor se quem está chamando é o admin.
 * Toda página e toda Server Action do painel chama requireAdmin() antes de
 * fazer qualquer coisa, porque Server Actions podem ser chamadas direto,
 * sem passar pelo proxy.
 */
import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "./supabase/server";

export async function requireAdmin() {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims || claims.app_metadata?.role !== "admin") {
    redirect("/admin/login");
  }

  return { supabase, email: (claims.email as string | undefined) ?? "" };
}
