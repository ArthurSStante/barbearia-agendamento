import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminTabs, { parseTab } from "@/components/admin/AdminTabs";
import AgendaTab from "@/components/admin/agenda/AgendaTab";
import BarbersTab from "@/components/admin/BarbersTab";
import BlocksTab from "@/components/admin/blocks/BlocksTab";
import ServicesTab from "@/components/admin/ServicesTab";
import { signOut } from "./actions";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Painel" };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">
      {/* Tudo que depende do login fica dentro do Suspense (lido a cada visita). */}
      <Suspense fallback={<p className="text-muted">Carregando painel…</p>}>
        <AdminContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AdminContent({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  // connection(): esta parte usa o relógio (validade do login, "hoje" na
  // agenda), então só pode rodar na hora da visita, nunca no build.
  await connection();
  // Confere de novo no servidor (o proxy é só a primeira barreira).
  const { supabase, email } = await requireAdmin();
  const params = await searchParams;
  const tab = parseTab(params.tab);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Painel do dono</p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Agenda da barbearia</h1>
        </div>
        <form action={signOut} className="flex items-center gap-3 text-sm text-muted">
          <span className="hidden sm:inline">{email}</span>
          <button type="submit" className="rounded-full border border-line px-4 py-2 hover:border-gold hover:text-gold">
            Sair
          </button>
        </form>
      </div>

      <AdminTabs current={tab} />

      <div className="mt-6">
        {tab === "agenda" && <AgendaTab supabase={supabase} params={params} />}
        {tab === "bloqueios" && <BlocksTab supabase={supabase} />}
        {tab === "servicos" && <ServicesTab supabase={supabase} />}
        {tab === "barbeiros" && <BarbersTab supabase={supabase} />}
      </div>
    </>
  );
}
