import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Entrar no painel" };

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-12 md:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Área do dono</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Entrar no painel</h1>
      <p className="mt-2 text-sm text-muted">Acesse a agenda da barbearia.</p>
      <LoginForm />
    </div>
  );
}
