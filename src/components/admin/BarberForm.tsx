"use client";

import { saveBarber } from "@/app/admin/actions";
import type { AdminBarber } from "@/lib/admin-data";
import { buttonClasses } from "../ui/button";
import { inputClasses } from "../ui/input";
import FormMessage from "./FormMessage";
import { useAdminForm } from "./useAdminForm";

/** Sem "barber" = cadastro. Com "barber" = edição. */
export default function BarberForm({ barber }: { barber?: AdminBarber }) {
  // Formulário de criação limpa depois de salvar; o de edição mantém os valores.
  const { result, pending, onSubmit } = useAdminForm(saveBarber, { resetOnSuccess: !barber });
  const p = barber ? `brb-${barber.id}` : "brb-new";

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-ink-card p-4">
      {barber && <input type="hidden" name="id" value={barber.id} />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end">
        <div>
          <label htmlFor={`${p}-name`} className="block text-xs font-semibold text-muted">
            Nome
          </label>
          <input id={`${p}-name`} name="name" required maxLength={60} defaultValue={barber?.name} className={`mt-1 ${inputClasses}`} />
        </div>
        <div>
          <label htmlFor={`${p}-specialty`} className="block text-xs font-semibold text-muted">
            Especialidade
          </label>
          <input
            id={`${p}-specialty`}
            name="specialty"
            maxLength={80}
            defaultValue={barber?.specialty ?? ""}
            className={`mt-1 ${inputClasses}`}
          />
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={barber?.active ?? true} className="size-4 accent-[var(--gold)]" />
          Ativo
        </label>
        <button type="submit" disabled={pending} className={buttonClasses(barber ? "outline" : "solid")}>
          {pending ? "Salvando…" : barber ? "Salvar" : "Cadastrar"}
        </button>
      </div>
      <div className="mt-2 empty:hidden">
        <FormMessage result={result} />
      </div>
    </form>
  );
}
