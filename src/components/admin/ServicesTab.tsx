import { getAllServices } from "@/lib/admin-data";
import type { createSessionClient } from "@/lib/supabase/server";
import ServiceForm from "./ServiceForm";

type Props = { supabase: Awaited<ReturnType<typeof createSessionClient>> };

export default async function ServicesTab({ supabase }: Props) {
  const services = await getAllServices(supabase);

  return (
    <div className="space-y-8">
      <section aria-labelledby="services-title">
        <h2 id="services-title" className="font-display text-xl font-semibold">
          Serviços e preços
        </h2>
        <p className="mt-1 text-sm text-muted">
          Desmarque &quot;Ativo&quot; para tirar um serviço do site sem apagar o histórico. Mudar a duração não altera
          agendamentos já feitos.
        </p>
        <ul className="mt-4 space-y-3">
          {services.map((service) => (
            <li key={service.id}>
              <ServiceForm service={service} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="new-service">
        <h2 id="new-service" className="font-display text-xl font-semibold">
          Novo serviço
        </h2>
        <div className="mt-4">
          <ServiceForm />
        </div>
      </section>
    </div>
  );
}
