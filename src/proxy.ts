/*
 * Proxy (no Next 16 o "middleware" passou a se chamar proxy).
 * Roda ANTES de qualquer página do /admin:
 *   - sem login (ou sem papel de admin) -> manda para /admin/login
 *   - já logado como admin e abriu /admin/login -> manda para /admin
 * É a primeira barreira. A segunda é requireAdmin() em cada página e ação,
 * e a última é o RLS do banco.
 */
import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { response, isAdmin } = await updateSession(request);
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/admin/login";

  if (!isAdmin && !isLoginPage) {
    return redirectKeepingCookies(request, "/admin/login", response);
  }
  if (isAdmin && isLoginPage) {
    return redirectKeepingCookies(request, "/admin", response);
  }
  return response;
}

// Ao redirecionar, copia os cookies renovados para a nova resposta;
// senão o navegador perderia o token atualizado.
function redirectKeepingCookies(request: NextRequest, path: string, from: NextResponse) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  // Só roda no painel. As páginas públicas (/agendar) não precisam de sessão.
  matcher: ["/admin", "/admin/:path*"],
};
