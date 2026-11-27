/*
 * Cliente do Supabase para as páginas públicas, usado SÓ no servidor.
 * Usa a chave "anon" (a mesma de um visitante), então o RLS do banco continua
 * valendo: ele lê serviços/barbeiros, cria agendamento pendente e chama
 * get_busy_slots, mas nunca lê nome ou telefone de clientes.
 * A service_role key não é necessária aqui.
 */
import "server-only"; // dá erro de build se alguém importar isto num componente do navegador
import { createClient } from "@supabase/supabase-js";

export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL ou NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local");
  }
  // persistSession: false -> não guarda login; aqui ninguém está logado.
  return createClient(url, key, { auth: { persistSession: false } });
}
