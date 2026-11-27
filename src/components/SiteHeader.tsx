"use client";
/*
 * Cabeçalho de todas as páginas. É "use client" porque precisa saber em qual
 * endereço o usuário está (usePathname) para trocar o texto da direita:
 * "Agendamento" no site do cliente e "Painel" nas páginas /admin.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";

export default function SiteHeader() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <header className="border-b border-line bg-ink/95">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 md:px-6">
        {/* No painel, o logo leva de volta à agenda; no site, ao agendamento. */}
        <Link href={isAdmin ? "/admin" : "/agendar"} className="font-display text-xl font-bold md:text-2xl">
          <Logo />
        </Link>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">
          {isAdmin ? "Painel" : "Agendamento"}
        </span>
      </div>
    </header>
  );
}
