/*
 * Cliente do Supabase com a SESSÃO do usuário logado (lida dos cookies).
 * Usado no painel /admin, em Server Components e Server Actions.
 * Usa a chave pública: quem decide o que o admin pode ver é o RLS do banco
 * (função is_admin), não este código. Nada de service_role aqui.
 */
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSessionClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // Em Server Components o Next não deixa gravar cookies (só em
          // Server Actions). Tudo bem: o proxy.ts já renova a sessão antes.
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // ignorado de propósito
          }
        },
      },
    },
  );
}
