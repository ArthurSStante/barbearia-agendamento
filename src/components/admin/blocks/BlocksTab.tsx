import { getAllBarbers, getBlocks } from "@/lib/admin-data";
import { toZonedDateString, toZonedTimeLabel } from "@/lib/dates";
import { formatLongDate } from "@/lib/format";
import type { createSessionClient } from "@/lib/supabase/server";
import BlockForm from "./BlockForm";
import DeleteBlockButton from "./DeleteBlockButton";

type Props = { supabase: Awaited<ReturnType<typeof createSessionClient>> };

export default async function BlocksTab({ supabase }: Props) {
  const now = new Date();
  const [barbers, blocks] = await Promise.all([getAllBarbers(supabase), getBlocks(supabase, now)]);
  const nameOf = (id: string) => barbers.find((b) => b.id === id)?.name ?? "—";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <section aria-labelledby="new-block">
        <h2 id="new-block" className="font-display text-xl font-semibold">
          Bloquear horário
        </h2>
        <p className="mt-1 text-sm text-muted">Almoço, folga, consulta… o cliente não verá esse horário.</p>
        <BlockForm barbers={barbers.filter((b) => b.active)} today={toZonedDateString(now)} />
      </section>

      <section aria-labelledby="block-list">
        <h2 id="block-list" className="font-display text-xl font-semibold">
          Próximos bloqueios
        </h2>
        {blocks.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nenhum bloqueio marcado.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {blocks.map((block) => {
              const start = new Date(block.starts_at);
              return (
                <li key={block.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-card p-3">
                  <div className="text-sm">
                    <p className="font-semibold">{nameOf(block.barber_id)}</p>
                    <p className="text-muted first-letter:uppercase">
                      {formatLongDate(toZonedDateString(start))}, {toZonedTimeLabel(start)}–
                      {toZonedTimeLabel(new Date(block.ends_at))}
                    </p>
                    {block.reason && <p className="text-muted">{block.reason}</p>}
                  </div>
                  <DeleteBlockButton id={block.id} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
