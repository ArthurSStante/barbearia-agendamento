/*
 * Renova a sessão do Supabase a cada visita ao /admin e diz se o usuário
 * logado é admin. Chamado pelo src/proxy.ts (o antigo "middleware").
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  // A resposta precisa ser recriada quando os cookies mudam, para o
  // navegador receber o token renovado.
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          // Cabeçalhos que impedem CDNs de guardar a resposta com o cookie de outra pessoa.
          for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
        },
      },
    },
  );

  // getClaims() valida o token (assinatura e validade) e já renova se precisar.
  // Não use getSession() aqui: ele confia no cookie sem conferir.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const isAdmin = claims?.app_metadata?.role === "admin";

  return { response, isLoggedIn: Boolean(claims), isAdmin };
}
