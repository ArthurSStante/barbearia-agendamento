"use client";

import { saveService } from "@/app/admin/actions";
import type { AdminService } from "@/lib/admin-data";
import { buttonClasses } from "../ui/button";
import { inputClasses } from "../ui/input";
import FormMessage from "./FormMessage";
import { useAdminForm } from "./useAdminForm";

/** Sem "service" = formulário de criação. Com "service" = edição. */
export default function ServiceForm({ service }: { service?: AdminService }) {
  // Formulário de criação limpa depois de salvar; o de edição mantém os valores.
  const { result, pending, onSubmit } = useAdminForm(saveService, { resetOnSuccess: !service });
  // Prefixo único para os ids dos campos (cada linha tem seus próprios labels).
  const p = service ? `svc-${service.id}` : "svc-new";

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-ink-card p-4">
      {service && <input type="hidden" name="id" value={service.id} />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_9rem_9rem_auto_auto] lg:items-end">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor={`${p}-name`} className="block text-xs font-semibold text-muted">
            Nome
          </label>
          <input id={`${p}-name`} name="name" required maxLength={60} defaultValue={service?.name} className={`mt-1 ${inputClasses}`} />
        </div>
        <div>
          <label htmlFor={`${p}-price`} className="block text-xs font-semibold text-muted">
            Preço (R$)
          </label>
          <input
            id={`${p}-price`}
            name="price"
            inputMode="decimal"
            required
            defaultValue={service ? service.price.toFixed(2).replace(".", ",") : ""}
            className={`mt-1 ${inputClasses}`}
          />
        </div>
        <div>
          <label htmlFor={`${p}-duration`} className="block text-xs font-semibold text-muted">
            Duração (min)
          </label>
          <input
            id={`${p}-duration`}
            name="duration_min"
            type="number"
            min={5}
            max={480}
            step={5}
            required
            defaultValue={service?.duration_min}
            className={`mt-1 ${inputClasses}`}
          />
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={service?.active ?? true} className="size-4 accent-[var(--gold)]" />
          Ativo
        </label>
        <button type="submit" disabled={pending} className={buttonClasses(service ? "outline" : "solid")}>
          {pending ? "Salvando…" : service ? "Salvar" : "Adicionar"}
        </button>
      </div>
      <div className="mt-2 empty:hidden">
        <FormMessage result={result} />
      </div>
    </form>
  );
}
