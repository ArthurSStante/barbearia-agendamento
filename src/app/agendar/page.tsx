import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import BookingFlow from "@/components/booking/BookingFlow";
import { getActiveBarbers, getActiveServices } from "@/lib/catalog";
import { getBookableDates } from "@/lib/dates";

export const metadata: Metadata = { title: "Agendar horário" };

export default function AgendarPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Agendamento online</p>
      <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Agende seu horário</h1>
      <p className="mt-2 max-w-xl text-sm text-muted md:text-base">
        Escolha o serviço, o barbeiro e o melhor horário. Leva menos de um minuto.
      </p>

      {/* O título acima aparece na hora; os dados do banco chegam logo depois. */}
      <Suspense fallback={<LoadingState />}>
        <BookingData />
      </Suspense>
    </div>
  );
}

/** Busca serviços e barbeiros a cada visita (preços e barbeiros podem mudar no painel). */
async function BookingData() {
  // connection(): diz ao Next que esta parte depende do momento da visita
  // (a lista de dias começa "hoje"), então não pode ser gerada no build.
  await connection();
  const [services, barbers] = await Promise.all([getActiveServices(), getActiveBarbers()]);
  const dates = getBookableDates(new Date());

  if (services.length === 0 || barbers.length === 0) {
    return (
      <p className="mt-8 rounded-2xl border border-line bg-ink-card p-6 text-muted">
        O agendamento online está indisponível no momento.
      </p>
    );
  }

  return <BookingFlow services={services} barbers={barbers} dates={dates} />;
}

function LoadingState() {
  return (
    <div className="mt-8 space-y-3" aria-busy="true" aria-label="Carregando serviços">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-ink-card" />
      ))}
    </div>
  );
}
