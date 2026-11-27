"use server";

import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";

export type LoginState = { error: string | null; email: string };

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Preencha e-mail e senha.", email };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  // Mesma mensagem para e-mail ou senha errados: não revela quais e-mails existem.
  if (error) return { error: "E-mail ou senha incorretos.", email };

  // Login certo, mas o usuário não foi marcado como admin no banco.
  if (data.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "Este usuário não tem acesso ao painel.", email };
  }

  redirect("/admin");
}
